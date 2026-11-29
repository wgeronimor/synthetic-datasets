#!/usr/bin/env python3
"""Generate one or more synthetic datasets and their browser payloads."""

from __future__ import annotations

import argparse
import os
import sys
from collections import defaultdict
from datetime import date
from pathlib import Path

from synthetic_data.core import (
    SchemaError,
    load_generator,
    make_context,
    parse_as_of_date,
    read_json,
    resolve_options,
    validate_catalog,
    validate_dataset,
    validate_schema,
    write_catalog_payload,
    write_csv_output,
    write_dataset_payload,
)


PROJECT_ROOT = Path(__file__).resolve().parent


def parse_overrides(values: list[str]) -> dict[str, dict[str, str]]:
    result: dict[str, dict[str, str]] = defaultdict(dict)
    for value in values:
        key, separator, option_value = value.partition("=")
        dataset_option, dot, option = key.partition(".")
        if not separator or not dot or not dataset_option or not option:
            raise SchemaError(
                f"Invalid --set {value!r}; expected DATASET.OPTION=VALUE"
            )
        result[dataset_option][option] = option_value
    return dict(result)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Generate all available synthetic datasets or selected dataset IDs."
    )
    parser.add_argument(
        "datasets",
        nargs="*",
        help="dataset IDs to generate; omit to generate every available dataset",
    )
    parser.add_argument("--seed", type=int, default=42, help="repository-wide random seed")
    parser.add_argument(
        "--as-of-date",
        default=date.today().isoformat(),
        help="generation reference date in YYYY-MM-DD form",
    )
    parser.add_argument(
        "--output-root", type=Path, default=PROJECT_ROOT / "output"
    )
    parser.add_argument(
        "--set",
        action="append",
        default=[],
        metavar="DATASET.OPTION=VALUE",
        help="override a dataset-specific generation option; repeat as needed",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        as_of_date = parse_as_of_date(args.as_of_date)
        overrides = parse_overrides(args.set)
        catalog_path = PROJECT_ROOT / "datasets" / "catalog.json"
        catalog = read_json(catalog_path)
        validate_catalog(catalog)
        by_id = {entry["id"]: entry for entry in catalog["datasets"]}
        available = [entry["id"] for entry in catalog["datasets"] if entry["status"] == "available"]
        selected = args.datasets or available
        if len(selected) != len(set(selected)):
            raise SchemaError("A dataset may only be selected once")
        unknown = sorted(set(selected) - set(by_id))
        if unknown:
            raise SchemaError(f"Unknown datasets: {', '.join(unknown)}")
        planned = [dataset_id for dataset_id in selected if by_id[dataset_id]["status"] != "available"]
        if planned:
            raise SchemaError(f"Planned datasets cannot be generated: {', '.join(planned)}")
        unused_overrides = sorted(set(overrides) - set(selected))
        if unused_overrides:
            raise SchemaError(
                f"Overrides supplied for unselected datasets: {', '.join(unused_overrides)}"
            )

        site_data_dir = PROJECT_ROOT / "site-data"
        for dataset_id in selected:
            dataset_dir = PROJECT_ROOT / "datasets" / dataset_id
            schema = read_json(dataset_dir / "schema.json")
            validate_schema(schema, expected_id=dataset_id)
            options = resolve_options(schema, overrides.get(dataset_id, {}))
            context = make_context(args.seed, dataset_id, as_of_date)
            generate = load_generator(dataset_dir / "generator.py", dataset_id)
            data = generate(schema, options, context)
            validate_dataset(schema, data)
            csv_dir = write_csv_output(schema, data, args.output_root)
            write_dataset_payload(
                schema,
                data,
                site_data_dir,
                as_of_date,
                args.seed,
                options,
                Path(os.path.relpath(csv_dir, PROJECT_ROOT)).as_posix(),
            )
            row_count = sum(len(rows) for rows in data.values())
            print(
                f"Generated {dataset_id}: {len(data)} tables, {row_count:,} rows -> {csv_dir}"
            )

        write_catalog_payload(catalog, site_data_dir, args.output_root)
        return 0
    except SchemaError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())

