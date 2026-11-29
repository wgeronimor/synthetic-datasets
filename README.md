# Synthetic Dataset Repository

This repository produces relational synthetic datasets for analytics prototypes, demonstrations, and data engineering practice. Banking is the complete reference dataset; Operations and Finance are smaller examples of the same extensible format.

## Generate data

Create a virtual environment, install the dependency, and generate every available dataset:

```bash
python -m venv venv
./venv/bin/pip install -r requirements.txt
./venv/bin/python generate_datasets.py --as-of-date 2026-11-29
```

Generate selected datasets or override a dataset-specific option:

```bash
./venv/bin/python generate_datasets.py banking
./venv/bin/python generate_datasets.py banking finance --set banking.customers=500
```

CSV files are written to `output/<dataset>/csv/`, with a `<dataset>-csv.zip` archive for downloading the complete dataset at once. Open `index.html` directly in a browser to browse the catalog, schemas, preview rows, interactive entity relationship diagrams, and downloads. Each ERD can also be exported as a standalone SVG. No web server is required.

## Add a dataset

1. Add its catalog entry to `datasets/catalog.json` with status `available`.
2. Create `datasets/<id>/schema.json` using logical types (`integer`, `decimal`, `text`, `date`, or `boolean`).
3. Create `datasets/<id>/generator.py` with `generate(schema, options, context)` returning one row list for every schema table.
4. Run `generate_datasets.py <id>`. Shared validation checks row shapes, keys, types, and relationships before publishing output.

Catalog entries with status `planned` need no schema or generator and appear as “Coming soon.”

## Test

```bash
./venv/bin/python -m unittest discover -s tests -v
node --check assets/catalog.js
node --check assets/viewer.js
```

