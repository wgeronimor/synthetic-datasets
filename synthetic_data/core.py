from __future__ import annotations

import csv
import hashlib
import importlib.util
import json
import random
import shutil
import tempfile
import uuid
import zipfile
from dataclasses import dataclass
from datetime import date, datetime
from pathlib import Path
from typing import Any

from faker import Faker


LOGICAL_TYPES = {"integer", "decimal", "text", "date", "boolean"}


class SchemaError(ValueError):
    """Raised when a catalog, schema, option, or generated row is invalid."""


@dataclass(frozen=True)
class GenerationContext:
    seed: int
    as_of_date: date
    rng: random.Random
    fake: Faker


def read_json(path: Path) -> dict[str, Any]:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise SchemaError(f"Cannot read {path}: {exc}") from exc


def validate_catalog(catalog: dict[str, Any]) -> None:
    if catalog.get("version") != 1:
        raise SchemaError("Catalog version must be 1")
    entries = catalog.get("datasets")
    if not isinstance(entries, list) or not entries:
        raise SchemaError("Catalog must contain a non-empty datasets list")
    seen: set[str] = set()
    for entry in entries:
        dataset_id = entry.get("id")
        if not isinstance(dataset_id, str) or not dataset_id.replace("_", "").isalnum():
            raise SchemaError(f"Invalid dataset id: {dataset_id!r}")
        if dataset_id in seen:
            raise SchemaError(f"Duplicate dataset id: {dataset_id}")
        seen.add(dataset_id)
        if entry.get("status") not in {"available", "planned"}:
            raise SchemaError(f"{dataset_id}: status must be available or planned")
        for field in ("name", "category", "summary"):
            if not entry.get(field):
                raise SchemaError(f"{dataset_id}: missing catalog field {field}")


def validate_schema(schema: dict[str, Any], expected_id: str | None = None) -> None:
    if schema.get("version") != 1:
        raise SchemaError("Schema version must be 1")
    dataset_id = schema.get("id")
    if expected_id and dataset_id != expected_id:
        raise SchemaError(f"Schema id {dataset_id!r} does not match {expected_id!r}")
    domains = schema.get("domains")
    if not isinstance(domains, list) or not domains or len(set(domains)) != len(domains):
        raise SchemaError(f"{dataset_id}: domains must be a non-empty unique list")
    tables = schema.get("tables")
    if not isinstance(tables, list) or not tables:
        raise SchemaError(f"{dataset_id}: tables must be a non-empty list")

    by_table: dict[str, dict[str, Any]] = {}
    for table in tables:
        table_id = table.get("id")
        if not table_id or table_id in by_table:
            raise SchemaError(f"{dataset_id}: duplicate or missing table id {table_id!r}")
        by_table[table_id] = table
        if table.get("domain") not in domains:
            raise SchemaError(f"{dataset_id}.{table_id}: unknown domain {table.get('domain')!r}")
        if not table.get("name") or not table.get("description"):
            raise SchemaError(f"{dataset_id}.{table_id}: name and description are required")
        columns = table.get("columns")
        if not isinstance(columns, list) or not columns:
            raise SchemaError(f"{dataset_id}.{table_id}: columns must be non-empty")
        names = [column.get("name") for column in columns]
        if any(not name for name in names) or len(set(names)) != len(names):
            raise SchemaError(f"{dataset_id}.{table_id}: duplicate or missing column name")
        for column in columns:
            if column.get("type") not in LOGICAL_TYPES:
                raise SchemaError(
                    f"{dataset_id}.{table_id}.{column.get('name')}: invalid logical type"
                )

    for table_id, table in by_table.items():
        for column in table["columns"]:
            reference = column.get("references")
            if not reference:
                continue
            target = by_table.get(reference.get("table"))
            if not target:
                raise SchemaError(
                    f"{dataset_id}.{table_id}.{column['name']}: unknown referenced table"
                )
            target_columns = {item["name"] for item in target["columns"]}
            if reference.get("column") not in target_columns:
                raise SchemaError(
                    f"{dataset_id}.{table_id}.{column['name']}: unknown referenced column"
                )
        fixed_rows = table.get("fixed_rows", [])
        if not isinstance(fixed_rows, list):
            raise SchemaError(f"{dataset_id}.{table_id}: fixed_rows must be a list")
        _validate_rows_for_table(dataset_id, table, fixed_rows)

    options = schema.get("generation_options", {})
    if not isinstance(options, dict):
        raise SchemaError(f"{dataset_id}: generation_options must be an object")
    for name, spec in options.items():
        if spec.get("type") not in {"integer", "decimal", "text", "boolean"}:
            raise SchemaError(f"{dataset_id}: invalid option type for {name}")
        if "default" not in spec:
            raise SchemaError(f"{dataset_id}: option {name} requires a default")
        _coerce_option(dataset_id, name, spec["default"], spec)


def _validate_rows_for_table(
    dataset_id: str, table: dict[str, Any], rows: list[dict[str, Any]]
) -> None:
    columns = table["columns"]
    expected = [column["name"] for column in columns]
    expected_set = set(expected)
    for index, row in enumerate(rows, start=1):
        if not isinstance(row, dict) or set(row) != expected_set:
            raise SchemaError(
                f"{dataset_id}.{table['id']} row {index}: expected columns {expected}"
            )
        for column in columns:
            value = row[column["name"]]
            if value in (None, "") and column.get("nullable"):
                continue
            if value in (None, ""):
                raise SchemaError(
                    f"{dataset_id}.{table['id']} row {index}: {column['name']} is required"
                )
            logical_type = column["type"]
            valid = True
            if logical_type == "integer":
                valid = isinstance(value, int) and not isinstance(value, bool)
            elif logical_type == "decimal":
                valid = isinstance(value, (int, float)) and not isinstance(value, bool)
            elif logical_type == "text":
                valid = isinstance(value, str)
            elif logical_type == "boolean":
                valid = isinstance(value, bool)
            elif logical_type == "date":
                try:
                    date.fromisoformat(str(value))
                except ValueError:
                    valid = False
            if not valid:
                raise SchemaError(
                    f"{dataset_id}.{table['id']} row {index}: invalid {logical_type} "
                    f"value for {column['name']}: {value!r}"
                )


def validate_dataset(schema: dict[str, Any], data: dict[str, list[dict[str, Any]]]) -> None:
    dataset_id = schema["id"]
    tables = {table["id"]: table for table in schema["tables"]}
    if set(data) != set(tables):
        missing = sorted(set(tables) - set(data))
        extra = sorted(set(data) - set(tables))
        raise SchemaError(f"{dataset_id}: generated table mismatch; missing={missing}, extra={extra}")
    for table_id, table in tables.items():
        _validate_rows_for_table(dataset_id, table, data[table_id])
        primary_keys = [column["name"] for column in table["columns"] if column.get("primary_key")]
        if primary_keys:
            keys = [tuple(row[name] for name in primary_keys) for row in data[table_id]]
            if len(keys) != len(set(keys)):
                raise SchemaError(f"{dataset_id}.{table_id}: duplicate primary key")

    for table_id, table in tables.items():
        for column in table["columns"]:
            reference = column.get("references")
            if not reference:
                continue
            valid_values = {row[reference["column"]] for row in data[reference["table"]]}
            for index, row in enumerate(data[table_id], start=1):
                value = row[column["name"]]
                if value in (None, "") and column.get("nullable"):
                    continue
                if value not in valid_values:
                    raise SchemaError(
                        f"{dataset_id}.{table_id} row {index}: {column['name']}={value!r} "
                        f"does not reference {reference['table']}.{reference['column']}"
                    )


def make_context(seed: int, dataset_id: str, as_of_date: date) -> GenerationContext:
    digest = hashlib.sha256(f"{seed}:{dataset_id}".encode()).digest()
    dataset_seed = int.from_bytes(digest[:8], "big")
    fake = Faker()
    fake.seed_instance(dataset_seed)
    return GenerationContext(dataset_seed, as_of_date, random.Random(dataset_seed), fake)


def load_generator(path: Path, dataset_id: str):
    spec = importlib.util.spec_from_file_location(f"synthetic_dataset_{dataset_id}", path)
    if spec is None or spec.loader is None:
        raise SchemaError(f"Cannot load generator for {dataset_id}: {path}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    generate = getattr(module, "generate", None)
    if not callable(generate):
        raise SchemaError(f"{path} must define generate(schema, options, context)")
    return generate


def resolve_options(
    schema: dict[str, Any], raw_overrides: dict[str, str]
) -> dict[str, Any]:
    specs = schema.get("generation_options", {})
    unknown = sorted(set(raw_overrides) - set(specs))
    if unknown:
        raise SchemaError(f"{schema['id']}: unknown generation options: {', '.join(unknown)}")
    resolved = {}
    for name, spec in specs.items():
        raw_value = raw_overrides.get(name, spec["default"])
        resolved[name] = _coerce_option(schema["id"], name, raw_value, spec)
    return resolved


def _coerce_option(dataset_id: str, name: str, value: Any, spec: dict[str, Any]) -> Any:
    option_type = spec["type"]
    try:
        if option_type == "integer":
            result = int(value)
        elif option_type == "decimal":
            result = float(value)
        elif option_type == "boolean":
            if isinstance(value, bool):
                result = value
            elif str(value).lower() in {"true", "1", "yes"}:
                result = True
            elif str(value).lower() in {"false", "0", "no"}:
                result = False
            else:
                raise ValueError
        else:
            result = str(value)
    except (TypeError, ValueError) as exc:
        raise SchemaError(f"{dataset_id}.{name}: invalid {option_type} value {value!r}") from exc
    if "minimum" in spec and result < spec["minimum"]:
        raise SchemaError(f"{dataset_id}.{name}: must be at least {spec['minimum']}")
    if "maximum" in spec and result > spec["maximum"]:
        raise SchemaError(f"{dataset_id}.{name}: must be at most {spec['maximum']}")
    return result


def write_csv_output(
    schema: dict[str, Any], data: dict[str, list[dict[str, Any]]], output_root: Path
) -> Path:
    output_root.mkdir(parents=True, exist_ok=True)
    dataset_id = schema["id"]
    temporary = Path(tempfile.mkdtemp(prefix=f".{dataset_id}-", dir=output_root))
    csv_dir = temporary / "csv"
    csv_dir.mkdir()
    try:
        for table in schema["tables"]:
            columns = [column["name"] for column in table["columns"]]
            with (csv_dir / f"{table['id']}.csv").open(
                "w", newline="", encoding="utf-8"
            ) as handle:
                writer = csv.DictWriter(handle, fieldnames=columns)
                writer.writeheader()
                writer.writerows(data[table["id"]])

        archive_path = temporary / f"{dataset_id}-csv.zip"
        with zipfile.ZipFile(archive_path, "w", compression=zipfile.ZIP_DEFLATED) as archive:
            for csv_path in sorted(csv_dir.glob("*.csv")):
                archive.write(csv_path, arcname=f"csv/{csv_path.name}")

        target = output_root / dataset_id
        backup = output_root / f".{dataset_id}-backup-{uuid.uuid4().hex}"
        if target.exists():
            target.replace(backup)
        try:
            temporary.replace(target)
        except Exception:
            if backup.exists() and not target.exists():
                backup.replace(target)
            raise
        if backup.exists():
            shutil.rmtree(backup)
        return target / "csv"
    except Exception:
        if temporary.exists():
            shutil.rmtree(temporary)
        raise


def write_dataset_payload(
    schema: dict[str, Any],
    data: dict[str, list[dict[str, Any]]],
    site_data_dir: Path,
    as_of_date: date,
    seed: int,
    options: dict[str, Any],
    csv_path_prefix: str,
) -> Path:
    site_data_dir.mkdir(parents=True, exist_ok=True)
    payload = {
        "id": schema["id"],
        "name": schema["name"],
        "category": schema["category"],
        "summary": schema["summary"],
        "description": schema["description"],
        "domains": schema["domains"],
        "as_of_date": as_of_date.isoformat(),
        "seed": seed,
        "options": options,
        "download_all_path": (
            f"{csv_path_prefix.rsplit('/', 1)[0]}/{schema['id']}-csv.zip"
        ),
        "tables": [],
    }
    for table in schema["tables"]:
        rows = data[table["id"]]
        payload["tables"].append(
            {
                **{key: value for key, value in table.items() if key != "fixed_rows"},
                "row_count": len(rows),
                "preview_rows": rows[:5],
                "csv_path": f"{csv_path_prefix.rstrip('/')}/{table['id']}.csv",
            }
        )
    target = site_data_dir / f"{schema['id']}.js"
    _write_javascript(target, "window.SYNTHETIC_DATASET", payload)
    return target


def write_catalog_payload(
    catalog: dict[str, Any], site_data_dir: Path, output_root: Path
) -> Path:
    entries = []
    for entry in catalog["datasets"]:
        generated = (
            entry["status"] == "available"
            and (site_data_dir / f"{entry['id']}.js").exists()
            and (output_root / entry["id"] / "csv").exists()
        )
        entries.append({**entry, "generated": generated})
    payload = {
        "title": catalog.get("title", "Synthetic Datasets"),
        "description": catalog.get("description", ""),
        "datasets": entries,
    }
    target = site_data_dir / "catalog.js"
    _write_javascript(target, "window.SYNTHETIC_DATASETS", payload)
    return target


def _write_javascript(path: Path, variable: str, payload: dict[str, Any]) -> None:
    content = f"{variable} = {json.dumps(payload, indent=2, ensure_ascii=False)};\n"
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_text(content, encoding="utf-8")
    temporary.replace(path)


def parse_as_of_date(value: str) -> date:
    try:
        return datetime.strptime(value, "%Y-%m-%d").date()
    except ValueError as exc:
        raise SchemaError(f"Invalid --as-of-date {value!r}; expected YYYY-MM-DD") from exc

