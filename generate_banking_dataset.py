#!/usr/bin/env python3
"""
Banking Dataset generator.

Populates the 22-table schema documented in "Banking Dataset.dc.html"
(Products & Accounts / Customers & Org / Transactions & Currency / Engagement),
in FK dependency order, and writes:

  - one CSV per table under ./output/csv/
  - the same tables into a PostgreSQL database, with real FOREIGN KEY constraints,
    via one save_<table>() method per table (see PostgresLoader below)

Usage:
  create database:  
    - CREATE DATABASE samplebanking WITH OWNER = usrsamplebanking ENCODING = 'UTF8';
    - CREATE USER usrsamplebanking WITH PASSWORD 'pwdsamplebanking';     
  create a virtualenv, install dependencies:
    - pip install faker psycopg2-binary
  run python script:
    - python generate_banking_dataset.py --customers 200 --seed 42 \
      --postgres-dsn "postgresql://usrsamplebanking:pwdsamplebanking@localhost:5432/samplebanking"

"""

from __future__ import annotations

import argparse
import csv
import random
from dataclasses import dataclass
from datetime import date, timedelta
from pathlib import Path

from faker import Faker

# --------------------------------------------------------------------------
# Fixed reference / lookup data — copied verbatim from the documented dataset.
# These are dimension tables; their contents come from the schema doc itself,
# not from randomized generation.
# --------------------------------------------------------------------------

PRODUCT_TYPES = [
    (1, "Deposit Accounts"),
    (2, "Credit Cards"),
    (3, "Loans"),
    (4, "Investment Products"),
]

PRODUCT_SUBTYPES = [
    # (id, product_type_id, name)
    (1, 1, "Checking Account"),
    (2, 1, "Savings Account"),
    (3, 2, "Rewards Visa"),
    (4, 3, "Personal Loan"),
    (5, 4, "Money Market Fund"),
]

CUSTOMER_TYPES = [
    (1, "Individual"),
    (2, "Small Business"),
    (3, "Corporate"),
    (4, "Government"),
]

IDENTITY_TYPES = [
    (1, "Passport"),
    (2, "National ID Card"),
    (3, "Driver's License"),
    (4, "Resident Permit"),
]

COUNTRIES = [
    (1, "United States"),
    (2, "Mexico"),
    (3, "Canada"),
    (4, "United Kingdom"),
    (5, "Spain"),
]

SEGMENTS = [
    (1, "Retail"),
    (2, "Private Banking"),
    (3, "SME"),
    (4, "Corporate"),
    (5, "Mass Affluent"),
]

UNITS = [
    (1, "Downtown Branch"),
    (2, "Riverside Branch"),
    (3, "Midtown Commercial Center"),
    (4, "North Corporate Hub"),
    (5, "Airport District Branch"),
]

BRANCHES = [
    # (id, unit_id, name)
    (1, 1, "Downtown Branch – Main St"),
    (2, 1, "Downtown Branch – 5th Ave"),
    (3, 2, "Riverside Branch"),
    (4, 3, "Midtown Commercial Center"),
    (5, 4, "North Corporate Hub"),
    (6, 5, "Airport District Branch"),
]

TRANSACTION_TYPES = [
    (1, "Card Purchase"),
    (2, "ATM Withdrawal"),
    (3, "Direct Deposit"),
    (4, "Loan Payment"),
    (5, "Interest Credit"),
]

CURRENCIES = [
    (1, "US Dollar (USD)"),
    (2, "Euro (EUR)"),
    (3, "British Pound (GBP)"),
    (4, "Mexican Peso (MXN)"),
]

# Approximate FX rate to USD, used to generate currency_rates history.
CURRENCY_BASE_RATE = {1: 1.0000, 2: 1.0840, 3: 1.2690, 4: 0.0540}

MOTIVATIONS = [
    (1, "Product Offer"),
    (2, "Courtesy Call"),
    (3, "Renewal Reminder"),
    (4, "Complaint Resolution"),
    (5, "Cross-sell"),
]

CONTACT_CHANNELS = [
    (1, "Phone"),
    (2, "Email"),
    (3, "Branch Visit"),
    (4, "Video Call"),
    (5, "SMS"),
]

GESTION_CATEGORIES = [
    (1, "Deposits"),
    (2, "Lending"),
    (3, "Investments"),
    (4, "Cards"),
]

GESTION_TYPES = [
    # (id, gestion_category_id, name)
    (1, 1, "New Account Opening"),
    (2, 2, "Mortgage Origination"),
    (3, 3, "Fund Subscription"),
    (4, 4, "Credit Line Increase"),
]

GESTION_SUBTYPES = [
    # (id, gestion_type_id, name)
    (1, 1, "Savings Account Opening"),
    (2, 2, "30-Year Fixed Mortgage"),
    (3, 3, "Money Market Fund Subscription"),
    (4, 4, "Rewards Visa Limit Increase"),
]

PROBABILITIES = [
    (1, "Low"),
    (2, "Medium"),
    (3, "High"),
    (4, "Committed"),
]

STATUS_GESTIONS = [
    # (id, name, is_final)
    (1, "Open", 0),
    (2, "Won", 1),
    (3, "Lost", 1),
    (4, "Cancelled", 1),
]

FIRST_NAMES_OFFICERS = [
    "Emily Carter", "Marcus Webb", "Priya Nair", "Daniel Osei", "Sofia Marin",
]

# --------------------------------------------------------------------------
# Schema: table name -> ordered column definitions, used to drive CSV headers
# and SQLite DDL. FKs point to (table, column).
# --------------------------------------------------------------------------

SCHEMA: dict[str, list[tuple[str, str, tuple[str, str] | None]]] = {
    "product_types": [
        ("product_type_id", "INTEGER PRIMARY KEY", None),
        ("name", "TEXT", None),
    ],
    "product_subtypes": [
        ("product_sub_type_id", "INTEGER PRIMARY KEY", None),
        ("product_type_id", "INTEGER", ("product_types", "product_type_id")),
        ("name", "TEXT", None),
    ],
    "customer_types": [
        ("customer_type_id", "INTEGER PRIMARY KEY", None),
        ("name", "TEXT", None),
    ],
    "identity_types": [
        ("identity_type_id", "INTEGER PRIMARY KEY", None),
        ("name", "TEXT", None),
    ],
    "countries": [
        ("country_id", "INTEGER PRIMARY KEY", None),
        ("name", "TEXT", None),
    ],
    "segments": [
        ("segment_id", "INTEGER PRIMARY KEY", None),
        ("name", "TEXT", None),
    ],
    "units": [
        ("unit_id", "INTEGER PRIMARY KEY", None),
        ("name", "TEXT", None),
    ],
    "branches": [
        ("branch_id", "INTEGER PRIMARY KEY", None),
        ("unit_id", "INTEGER", ("units", "unit_id")),
        ("name", "TEXT", None),
    ],
    "officers": [
        ("officer_id", "INTEGER PRIMARY KEY", None),
        ("branch_id", "INTEGER", ("branches", "branch_id")),
        ("name", "TEXT", None),
    ],
    "customers": [
        ("customer_id", "INTEGER PRIMARY KEY", None),
        ("joined_date", "TEXT", None),
        ("birth_date", "TEXT", None),
        ("name", "TEXT", None),
        ("segment_id", "INTEGER", ("segments", "segment_id")),
        ("officer_id", "INTEGER", ("officers", "officer_id")),
        ("customer_type_id", "INTEGER", ("customer_types", "customer_type_id")),
        ("identity_type_id", "INTEGER", ("identity_types", "identity_type_id")),
        ("resident_country_id", "INTEGER", ("countries", "country_id")),
    ],
    "products": [
        ("product_id", "INTEGER PRIMARY KEY", None),
        ("product_sub_type_id", "INTEGER", ("product_subtypes", "product_sub_type_id")),
        ("customer_id", "INTEGER", ("customers", "customer_id")),
        ("opened_date", "TEXT", None),
    ],
    "products_statements": [
        ("product_id", "INTEGER", ("products", "product_id")),
        ("balance", "REAL", None),
        ("statement_date", "TEXT", None),
    ],
    "transaction_types": [
        ("transaction_type_id", "INTEGER PRIMARY KEY", None),
        ("name", "TEXT", None),
    ],
    "currencies": [
        ("currency_id", "INTEGER PRIMARY KEY", None),
        ("name", "TEXT", None),
    ],
    "currency_rates": [
        ("currency_id", "INTEGER", ("currencies", "currency_id")),
        ("rate_date", "TEXT", None),
        ("rate", "REAL", None),
    ],
    "transactions": [
        ("transaction_id", "INTEGER PRIMARY KEY", None),
        ("date", "TEXT", None),
        ("amount", "REAL", None),
        ("product_id", "INTEGER", ("products", "product_id")),
        ("transaction_type_id", "INTEGER", ("transaction_types", "transaction_type_id")),
        ("currency_id", "INTEGER", ("currencies", "currency_id")),
    ],
    "motivations": [
        ("motivation_id", "INTEGER PRIMARY KEY", None),
        ("name", "TEXT", None),
    ],
    "contact_channels": [
        ("contact_channel_id", "INTEGER PRIMARY KEY", None),
        ("name", "TEXT", None),
    ],
    "activities": [
        ("activity_id", "INTEGER PRIMARY KEY", None),
        ("date", "TEXT", None),
        ("officer_id", "INTEGER", ("officers", "officer_id")),
        ("motivation_id", "INTEGER", ("motivations", "motivation_id")),
        ("contact_channel_id", "INTEGER", ("contact_channels", "contact_channel_id")),
    ],
    "gestion_categories": [
        ("gestion_category_id", "INTEGER PRIMARY KEY", None),
        ("name", "TEXT", None),
    ],
    "gestion_types": [
        ("gestion_type_id", "INTEGER PRIMARY KEY", None),
        ("gestion_category_id", "INTEGER", ("gestion_categories", "gestion_category_id")),
        ("name", "TEXT", None),
    ],
    "gestion_subtypes": [
        ("gestion_subtype_id", "INTEGER PRIMARY KEY", None),
        ("gestion_type_id", "INTEGER", ("gestion_types", "gestion_type_id")),
        ("name", "TEXT", None),
    ],
    "probabilities": [
        ("probability_id", "INTEGER PRIMARY KEY", None),
        ("name", "TEXT", None),
    ],
    "status_gestions": [
        ("status_id", "INTEGER PRIMARY KEY", None),
        ("name", "TEXT", None),
        ("is_final", "INTEGER", None),
    ],
    "gestions": [
        ("gestion_id", "INTEGER PRIMARY KEY", None),
        ("gestion_subtype_id", "INTEGER", ("gestion_subtypes", "gestion_subtype_id")),
        ("date", "TEXT", None),
        ("amount", "REAL", None),
        ("currency_id", "INTEGER", ("currencies", "currency_id")),
        ("probability_id", "INTEGER", ("probabilities", "probability_id")),
        ("status_id", "INTEGER", ("status_gestions", "status_id")),
    ],
}

# Table build order == FK dependency order (parents before children).
TABLE_ORDER = [
    "product_types", "customer_types", "identity_types", "countries",
    "segments", "units", "transaction_types", "currencies", "motivations",
    "contact_channels", "gestion_categories", "probabilities", "status_gestions",
    "product_subtypes", "branches", "officers", "currency_rates", "gestion_types",
    "customers", "gestion_subtypes",
    "products", "gestions",
    "products_statements", "transactions", "activities",
]


def daterange_months(start: date, end: date):
    d = date(start.year, start.month, 1)
    while d <= end:
        # last day of month d
        if d.month == 12:
            nxt = date(d.year + 1, 1, 1)
        else:
            nxt = date(d.year, d.month + 1, 1)
        yield nxt - timedelta(days=1)
        d = nxt


@dataclass
class Config:
    n_customers: int
    n_officers: int
    max_products_per_customer: int
    n_activities: int
    n_gestions: int
    n_transactions_per_product: int
    statement_months: int
    seed: int
    out_dir: Path


def build_dataset(cfg: Config) -> dict[str, list[dict]]:
    rng = random.Random(cfg.seed)
    fake = Faker()
    Faker.seed(cfg.seed)

    data: dict[str, list[dict]] = {}

    # ---- fixed reference tables ----
    data["product_types"] = [{"product_type_id": i, "name": n} for i, n in PRODUCT_TYPES]
    data["product_subtypes"] = [
        {"product_sub_type_id": i, "product_type_id": t, "name": n} for i, t, n in PRODUCT_SUBTYPES
    ]
    data["customer_types"] = [{"customer_type_id": i, "name": n} for i, n in CUSTOMER_TYPES]
    data["identity_types"] = [{"identity_type_id": i, "name": n} for i, n in IDENTITY_TYPES]
    data["countries"] = [{"country_id": i, "name": n} for i, n in COUNTRIES]
    data["segments"] = [{"segment_id": i, "name": n} for i, n in SEGMENTS]
    data["units"] = [{"unit_id": i, "name": n} for i, n in UNITS]
    data["branches"] = [{"branch_id": i, "unit_id": u, "name": n} for i, u, n in BRANCHES]
    data["transaction_types"] = [{"transaction_type_id": i, "name": n} for i, n in TRANSACTION_TYPES]
    data["currencies"] = [{"currency_id": i, "name": n} for i, n in CURRENCIES]
    data["motivations"] = [{"motivation_id": i, "name": n} for i, n in MOTIVATIONS]
    data["contact_channels"] = [{"contact_channel_id": i, "name": n} for i, n in CONTACT_CHANNELS]
    data["gestion_categories"] = [{"gestion_category_id": i, "name": n} for i, n in GESTION_CATEGORIES]
    data["gestion_types"] = [
        {"gestion_type_id": i, "gestion_category_id": c, "name": n} for i, c, n in GESTION_TYPES
    ]
    data["gestion_subtypes"] = [
        {"gestion_subtype_id": i, "gestion_type_id": t, "name": n} for i, t, n in GESTION_SUBTYPES
    ]
    data["probabilities"] = [{"probability_id": i, "name": n} for i, n in PROBABILITIES]
    data["status_gestions"] = [
        {"status_id": i, "name": n, "is_final": f} for i, n, f in STATUS_GESTIONS
    ]

    # ---- currency_rates: one row per currency per day for the last statement window ----
    today = date.today()
    rate_start = today - timedelta(days=30)
    rows = []
    d = rate_start
    while d <= today:
        for cid, base in CURRENCY_BASE_RATE.items():
            wobble = 1 + rng.uniform(-0.01, 0.01)
            rows.append({"currency_id": cid, "rate_date": d.isoformat(), "rate": round(base * wobble, 4)})
        d += timedelta(days=1)
    data["currency_rates"] = rows

    # ---- officers ----
    officers = []
    branch_ids = [b[0] for b in BRANCHES]
    for i in range(1, cfg.n_officers + 1):
        branch_id = rng.choice(branch_ids)
        name = FIRST_NAMES_OFFICERS[(i - 1) % len(FIRST_NAMES_OFFICERS)] if i <= len(FIRST_NAMES_OFFICERS) else fake.name()
        officers.append({
            "officer_id": i,
            "branch_id": branch_id,
            "name": name,
        })
    data["officers"] = officers

    # ---- customers ----
    customers = []
    for cid in range(1, cfg.n_customers + 1):
        customer_type_id = rng.choices([1, 2, 3, 4], weights=[70, 18, 9, 3])[0]
        is_org = customer_type_id in (2, 3, 4)
        joined = fake.date_between(start_date="-15y", end_date="-30d")
        birth = "" if is_org else fake.date_of_birth(minimum_age=18, maximum_age=90).isoformat()
        name = fake.company() if is_org else fake.name()
        customers.append({
            "customer_id": cid,
            "joined_date": joined.isoformat(),
            "birth_date": birth,
            "name": name,
            "segment_id": rng.choice(SEGMENTS)[0],
            "officer_id": rng.choice(officers)["officer_id"],
            "customer_type_id": customer_type_id,
            "identity_type_id": rng.choice(IDENTITY_TYPES)[0],
            "resident_country_id": rng.choice(COUNTRIES)[0],
        })
    data["customers"] = customers

    # ---- products ----
    products = []
    product_id = 1
    subtype_ids = [s[0] for s in PRODUCT_SUBTYPES]
    for cust in customers:
        n_products = rng.randint(1, cfg.max_products_per_customer)
        chosen_subtypes = rng.sample(subtype_ids, k=min(n_products, len(subtype_ids)))
        cust_joined = date.fromisoformat(cust["joined_date"])
        for sub_id in chosen_subtypes:
            opened = fake.date_between(start_date=cust_joined, end_date="today")
            products.append({
                "product_id": product_id,
                "product_sub_type_id": sub_id,
                "customer_id": cust["customer_id"],
                "opened_date": opened.isoformat(),
            })
            product_id += 1
    data["products"] = products

    # ---- products_statements: monthly balance snapshot per product ----
    statements = []
    end = today
    for prod in products:
        opened = date.fromisoformat(prod["opened_date"])
        months = list(daterange_months(opened, end))[-cfg.statement_months:]
        balance = rng.uniform(200, 15000)
        for m in months:
            balance *= 1 + rng.uniform(-0.08, 0.10)
            balance = max(balance, 0)
            statements.append({
                "product_id": prod["product_id"],
                "balance": round(balance, 2),
                "statement_date": m.isoformat(),
            })
    data["products_statements"] = statements

    # ---- transactions ----
    transactions = []
    tx_id = 1
    type_amount_sign = {1: -1, 2: -1, 3: 1, 4: -1, 5: 1}
    for prod in products:
        opened = date.fromisoformat(prod["opened_date"])
        n_tx = rng.randint(0, cfg.n_transactions_per_product)
        for _ in range(n_tx):
            tx_type = rng.choice(TRANSACTION_TYPES)[0]
            sign = type_amount_sign[tx_type]
            amount = round(sign * rng.uniform(5, 3500), 2)
            tx_date = fake.date_between(start_date=opened, end_date="today")
            transactions.append({
                "transaction_id": tx_id,
                "date": tx_date.isoformat(),
                "amount": amount,
                "product_id": prod["product_id"],
                "transaction_type_id": tx_type,
                "currency_id": 1,
            })
            tx_id += 1
    data["transactions"] = transactions

    # ---- activities ----
    activities = []
    for i in range(1, cfg.n_activities + 1):
        officer = rng.choice(officers)
        act_date = fake.date_between(start_date="-1y", end_date="today")
        activities.append({
            "activity_id": i,
            "date": act_date.isoformat(),
            "officer_id": officer["officer_id"],
            "motivation_id": rng.choice(MOTIVATIONS)[0],
            "contact_channel_id": rng.choice(CONTACT_CHANNELS)[0],
        })
    data["activities"] = activities

    # ---- gestions ----
    gestions = []
    gestion_subtype_ids = [g[0] for g in GESTION_SUBTYPES]
    for i in range(1, cfg.n_gestions + 1):
        status_id = rng.choice(STATUS_GESTIONS)[0]
        g_date = fake.date_between(start_date="-1y", end_date="today")
        gestions.append({
            "gestion_id": i,
            "gestion_subtype_id": rng.choice(gestion_subtype_ids),
            "date": g_date.isoformat(),
            "amount": round(rng.uniform(1000, 400000), 2),
            "currency_id": 1,
            "probability_id": rng.choice(PROBABILITIES)[0],
            "status_id": status_id,
        })
    data["gestions"] = gestions

    return data


def write_csvs(data: dict[str, list[dict]], out_dir: Path) -> None:
    csv_dir = out_dir / "csv"
    csv_dir.mkdir(parents=True, exist_ok=True)
    for table in TABLE_ORDER:
        rows = data[table]
        columns = [c[0] for c in SCHEMA[table]]
        with open(csv_dir / f"{table}.csv", "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=columns)
            writer.writeheader()
            writer.writerows(rows)
    print(f"Wrote {len(TABLE_ORDER)} CSV files to {csv_dir}")


# --------------------------------------------------------------------------
# PostgreSQL type mapping. SCHEMA above uses SQLite-flavored types
# ("INTEGER PRIMARY KEY", "REAL", "TEXT"); translate those to their
# PostgreSQL equivalents for DDL generation.
# --------------------------------------------------------------------------

def _pg_type(sql_type: str) -> str:
    if sql_type == "INTEGER PRIMARY KEY":
        return "INTEGER PRIMARY KEY"
    if sql_type == "REAL":
        return "NUMERIC(18,4)"
    if sql_type == "INTEGER":
        return "INTEGER"
    if sql_type == "TEXT":
        return "TEXT"
    return sql_type


class PostgresLoader:
    """Creates the schema in PostgreSQL and exposes one save_<table>() method
    per table, so each table can be populated individually and in FK order.
    """

    def __init__(self, dsn: str):
        try:
            import psycopg2
        except ImportError as exc:
            raise SystemExit(
                "psycopg2 is required for --postgres-dsn. Install it with:\n"
                "  pip install psycopg2-binary"
            ) from exc
        self._psycopg2 = psycopg2
        self.conn = psycopg2.connect(dsn)
        self.conn.autocommit = False

    def close(self) -> None:
        self.conn.close()

    def __enter__(self) -> "PostgresLoader":
        return self

    def __exit__(self, exc_type, exc, tb) -> None:
        if exc_type is None:
            self.conn.commit()
        else:
            self.conn.rollback()
        self.close()

    def create_schema(self, drop_existing: bool = True) -> None:
        with self.conn.cursor() as cur:
            if drop_existing:
                for table in reversed(TABLE_ORDER):
                    cur.execute(f'DROP TABLE IF EXISTS "{table}" CASCADE;')
            for table in TABLE_ORDER:
                col_defs = []
                fk_defs = []
                for name, sql_type, fk in SCHEMA[table]:
                    col_defs.append(f'"{name}" {_pg_type(sql_type)}')
                    if fk:
                        ref_table, ref_col = fk
                        fk_defs.append(
                            f'FOREIGN KEY ("{name}") REFERENCES "{ref_table}"("{ref_col}")'
                        )
                ddl = f'CREATE TABLE "{table}" (\n  ' + ",\n  ".join(col_defs + fk_defs) + "\n);"
                cur.execute(ddl)
        self.conn.commit()

    def _save(self, table: str, rows: list[dict]) -> int:
        if not rows:
            return 0
        from psycopg2.extras import execute_values

        columns = [c[0] for c in SCHEMA[table]]
        sql = f'INSERT INTO "{table}" ({", ".join(columns)}) VALUES %s'
        values = [[r[c] for c in columns] for r in rows]
        with self.conn.cursor() as cur:
            execute_values(cur, sql, values)
        self.conn.commit()
        return len(rows)

    # One explicit method per table, in FK dependency order.
    def save_product_types(self, rows): return self._save("product_types", rows)
    def save_customer_types(self, rows): return self._save("customer_types", rows)
    def save_identity_types(self, rows): return self._save("identity_types", rows)
    def save_countries(self, rows): return self._save("countries", rows)
    def save_segments(self, rows): return self._save("segments", rows)
    def save_units(self, rows): return self._save("units", rows)
    def save_transaction_types(self, rows): return self._save("transaction_types", rows)
    def save_currencies(self, rows): return self._save("currencies", rows)
    def save_motivations(self, rows): return self._save("motivations", rows)
    def save_contact_channels(self, rows): return self._save("contact_channels", rows)
    def save_gestion_categories(self, rows): return self._save("gestion_categories", rows)
    def save_probabilities(self, rows): return self._save("probabilities", rows)
    def save_status_gestions(self, rows): return self._save("status_gestions", rows)
    def save_product_subtypes(self, rows): return self._save("product_subtypes", rows)
    def save_branches(self, rows): return self._save("branches", rows)
    def save_officers(self, rows): return self._save("officers", rows)
    def save_currency_rates(self, rows): return self._save("currency_rates", rows)
    def save_gestion_types(self, rows): return self._save("gestion_types", rows)
    def save_customers(self, rows): return self._save("customers", rows)
    def save_gestion_subtypes(self, rows): return self._save("gestion_subtypes", rows)
    def save_products(self, rows): return self._save("products", rows)
    def save_gestions(self, rows): return self._save("gestions", rows)
    def save_products_statements(self, rows): return self._save("products_statements", rows)
    def save_transactions(self, rows): return self._save("transactions", rows)
    def save_activities(self, rows): return self._save("activities", rows)


def write_postgres(data: dict[str, list[dict]], dsn: str) -> None:
    with PostgresLoader(dsn) as loader:
        loader.create_schema(drop_existing=True)
        for table in TABLE_ORDER:
            save_method = getattr(loader, f"save_{table}")
            n = save_method(data[table])
            print(f"  inserted {n:>6} rows into {table}")
    print(f"Wrote all tables to PostgreSQL database ({dsn.split('@')[-1] if '@' in dsn else dsn})")


def main():
    parser = argparse.ArgumentParser(description="Generate the banking dataset (CSV + PostgreSQL).")
    parser.add_argument("--customers", type=int, default=200, help="number of customers to generate")
    parser.add_argument("--officers", type=int, default=15, help="number of officers to generate")
    parser.add_argument("--max-products-per-customer", type=int, default=4)
    parser.add_argument("--activities", type=int, default=500)
    parser.add_argument("--gestions", type=int, default=300)
    parser.add_argument("--transactions-per-product", type=int, default=20,
                         help="max transactions generated per product")
    parser.add_argument("--statement-months", type=int, default=12,
                         help="number of monthly balance snapshots per product")
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--out-dir", type=Path, default=Path("output"))
    parser.add_argument("--postgres-dsn", type=str, default="postgresql://usrsamplebanking:pwdsamplebanking@localhost:5432/samplebanking",
                         help="PostgreSQL DSN, e.g. postgresql://user:pass@host:5432/dbname. "
                              "If omitted, only CSVs are written.")
    parser.add_argument("--skip-csv", action="store_true", help="skip writing CSV files")
    args = parser.parse_args()

    cfg = Config(
        n_customers=args.customers,
        n_officers=args.officers,
        max_products_per_customer=args.max_products_per_customer,
        n_activities=args.activities,
        n_gestions=args.gestions,
        n_transactions_per_product=args.transactions_per_product,
        statement_months=args.statement_months,
        seed=args.seed,
        out_dir=args.out_dir,
    )

    data = build_dataset(cfg)
    if not args.skip_csv:
        write_csvs(data, cfg.out_dir)
    if args.postgres_dsn:
        write_postgres(data, args.postgres_dsn)

    print("\nRow counts:")
    for table in TABLE_ORDER:
        print(f"  {table:<24} {len(data[table])}")


if __name__ == "__main__":
    main()
