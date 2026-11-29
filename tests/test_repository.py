from __future__ import annotations

import tempfile
import unittest
import zipfile
import re
from datetime import date
from pathlib import Path

from synthetic_data.core import (
    load_generator,
    make_context,
    read_json,
    resolve_options,
    validate_catalog,
    validate_dataset,
    validate_schema,
    write_csv_output,
    write_dataset_payload,
)


ROOT = Path(__file__).resolve().parents[1]


class RepositoryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.catalog = read_json(ROOT / "datasets" / "catalog.json")

    def test_catalog_and_available_schemas_are_valid(self):
        validate_catalog(self.catalog)
        for entry in self.catalog["datasets"]:
            if entry["status"] != "available":
                continue
            dataset_dir = ROOT / "datasets" / entry["id"]
            self.assertTrue((dataset_dir / "generator.py").is_file())
            schema = read_json(dataset_dir / "schema.json")
            validate_schema(schema, entry["id"])

    def test_each_generator_is_deterministic_and_relational(self):
        as_of = date(2026, 11, 29)
        for entry in self.catalog["datasets"]:
            if entry["status"] != "available":
                continue
            dataset_id = entry["id"]
            dataset_dir = ROOT / "datasets" / dataset_id
            schema = read_json(dataset_dir / "schema.json")
            options = resolve_options(schema, self._small_overrides(dataset_id))
            generate = load_generator(dataset_dir / "generator.py", dataset_id)
            first = generate(schema, options, make_context(42, dataset_id, as_of))
            second = generate(schema, options, make_context(42, dataset_id, as_of))
            self.assertEqual(first, second)
            validate_dataset(schema, first)

    def test_output_and_payload_are_isolated_by_dataset(self):
        schema = read_json(ROOT / "datasets" / "finance" / "schema.json")
        options = resolve_options(schema, {"budget_months": "1", "journal_entries": "5"})
        generate = load_generator(ROOT / "datasets" / "finance" / "generator.py", "finance")
        data = generate(schema, options, make_context(7, "finance", date(2026, 11, 29)))
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            csv_dir = write_csv_output(schema, data, root / "output")
            payload = write_dataset_payload(
                schema, data, root / "site-data", date(2026, 11, 29), 7, options, "output/finance/csv"
            )
            self.assertEqual(csv_dir, root / "output" / "finance" / "csv")
            self.assertEqual(len(list(csv_dir.glob("*.csv"))), len(schema["tables"]))
            archive_path = csv_dir.parent / "finance-csv.zip"
            self.assertTrue(archive_path.is_file())
            with zipfile.ZipFile(archive_path) as archive:
                self.assertEqual(
                    set(archive.namelist()),
                    {f"csv/{table['id']}.csv" for table in schema["tables"]},
                )
            self.assertTrue(payload.is_file())
            self.assertFalse((root / "output" / "banking").exists())

    def test_browser_assets_are_dependency_free(self):
        combined = "\n".join(
            (ROOT / path).read_text(encoding="utf-8")
            for path in ("index.html", "dataset.html", "assets/catalog.js", "assets/viewer.js")
        )
        for forbidden in ("React", "<x-dc", "<sc-for", "support.js"):
            self.assertNotIn(forbidden, combined)
        self.assertIsNone(re.search(r"(?:src|href)=[\"']https?://", combined))

    def test_expected_relationship_counts(self):
        expected = {"banking": 24, "operations": 3, "finance": 4}
        for dataset_id, relationship_count in expected.items():
            schema = read_json(ROOT / "datasets" / dataset_id / "schema.json")
            actual = sum(
                1
                for table in schema["tables"]
                for column in table["columns"]
                if column.get("references")
            )
            self.assertEqual(actual, relationship_count)

    @staticmethod
    def _small_overrides(dataset_id):
        return {
            "banking": {
                "customers": "4", "officers": "2", "max_products_per_customer": "2",
                "activities": "5", "gestions": "5", "transactions_per_product": "3",
                "statement_months": "2"
            },
            "operations": {"work_centers": "3", "production_orders": "5", "downtime_events": "4"},
            "finance": {"budget_months": "2", "journal_entries": "5"},
        }[dataset_id]


if __name__ == "__main__":
    unittest.main()

