from __future__ import annotations

from datetime import date, timedelta


OFFICER_NAMES = ["Emily Carter", "Marcus Webb", "Priya Nair", "Daniel Osei", "Sofia Marin"]
CURRENCY_BASE_RATES = {1: 1.0000, 2: 1.0840, 3: 1.2690, 4: 0.0540}


def _fixed(schema, table_id):
    table = next(table for table in schema["tables"] if table["id"] == table_id)
    return [dict(row) for row in table.get("fixed_rows", [])]


def _random_date(rng, start, end):
    if start > end:
        return end
    return start + timedelta(days=rng.randint(0, (end - start).days))


def _month_ends(start, end):
    cursor = date(start.year, start.month, 1)
    while cursor <= end:
        following = date(cursor.year + (cursor.month == 12), cursor.month % 12 + 1, 1)
        yield min(following - timedelta(days=1), end)
        cursor = following


def generate(schema, options, context):
    rng, fake, today = context.rng, context.fake, context.as_of_date
    data = {}
    fixed_ids = [table["id"] for table in schema["tables"] if "fixed_rows" in table]
    for table_id in fixed_ids:
        data[table_id] = _fixed(schema, table_id)

    rates = []
    for offset in range(30, -1, -1):
        rate_date = today - timedelta(days=offset)
        for currency_id, base in CURRENCY_BASE_RATES.items():
            rates.append(
                {
                    "currency_id": currency_id,
                    "rate_date": rate_date.isoformat(),
                    "rate": round(base * (1 + rng.uniform(-0.01, 0.01)), 4),
                }
            )
    data["currency_rates"] = rates

    branch_ids = [row["branch_id"] for row in data["branches"]]
    officers = []
    for officer_id in range(1, options["officers"] + 1):
        name = OFFICER_NAMES[officer_id - 1] if officer_id <= len(OFFICER_NAMES) else fake.name()
        officers.append(
            {"officer_id": officer_id, "branch_id": rng.choice(branch_ids), "name": name}
        )
    data["officers"] = officers

    customers = []
    for customer_id in range(1, options["customers"] + 1):
        customer_type_id = rng.choices([1, 2, 3, 4], weights=[70, 18, 9, 3])[0]
        organization = customer_type_id != 1
        joined = _random_date(rng, today - timedelta(days=15 * 365), today - timedelta(days=30))
        age = rng.randint(18, 90)
        birth = "" if organization else (today - timedelta(days=age * 365 + rng.randint(0, 364))).isoformat()
        customers.append(
            {
                "customer_id": customer_id,
                "joined_date": joined.isoformat(),
                "birth_date": birth,
                "name": fake.company() if organization else fake.name(),
                "segment_id": rng.choice(data["segments"])["segment_id"],
                "officer_id": rng.choice(officers)["officer_id"],
                "customer_type_id": customer_type_id,
                "identity_type_id": rng.choice(data["identity_types"])["identity_type_id"],
                "resident_country_id": rng.choice(data["countries"])["country_id"],
            }
        )
    data["customers"] = customers

    subtype_ids = [row["product_sub_type_id"] for row in data["product_subtypes"]]
    products = []
    for customer in customers:
        count = min(rng.randint(1, options["max_products_per_customer"]), len(subtype_ids))
        for subtype_id in rng.sample(subtype_ids, count):
            opened = _random_date(rng, date.fromisoformat(customer["joined_date"]), today)
            products.append(
                {
                    "product_id": len(products) + 1,
                    "product_sub_type_id": subtype_id,
                    "customer_id": customer["customer_id"],
                    "opened_date": opened.isoformat(),
                }
            )
    data["products"] = products

    statements = []
    for product in products:
        opened = date.fromisoformat(product["opened_date"])
        months = list(_month_ends(opened, today))[-options["statement_months"] :]
        balance = rng.uniform(200, 15000)
        for statement_date in months:
            balance = max(0, balance * (1 + rng.uniform(-0.08, 0.10)))
            statements.append(
                {
                    "product_id": product["product_id"],
                    "balance": round(balance, 2),
                    "statement_date": statement_date.isoformat(),
                }
            )
    data["products_statements"] = statements

    signs = {1: -1, 2: -1, 3: 1, 4: -1, 5: 1}
    transactions = []
    for product in products:
        opened = date.fromisoformat(product["opened_date"])
        for _ in range(rng.randint(0, options["transactions_per_product"])):
            transaction_type_id = rng.choice(data["transaction_types"])["transaction_type_id"]
            transactions.append(
                {
                    "transaction_id": len(transactions) + 1,
                    "date": _random_date(rng, opened, today).isoformat(),
                    "amount": round(signs[transaction_type_id] * rng.uniform(5, 3500), 2),
                    "product_id": product["product_id"],
                    "transaction_type_id": transaction_type_id,
                    "currency_id": 1,
                }
            )
    data["transactions"] = transactions

    activities = []
    for activity_id in range(1, options["activities"] + 1):
        activities.append(
            {
                "activity_id": activity_id,
                "date": _random_date(rng, today - timedelta(days=365), today).isoformat(),
                "officer_id": rng.choice(officers)["officer_id"],
                "motivation_id": rng.choice(data["motivations"])["motivation_id"],
                "contact_channel_id": rng.choice(data["contact_channels"])["contact_channel_id"],
            }
        )
    data["activities"] = activities

    gestions = []
    for gestion_id in range(1, options["gestions"] + 1):
        gestions.append(
            {
                "gestion_id": gestion_id,
                "gestion_subtype_id": rng.choice(data["gestion_subtypes"])["gestion_subtype_id"],
                "date": _random_date(rng, today - timedelta(days=365), today).isoformat(),
                "amount": round(rng.uniform(1000, 400000), 2),
                "currency_id": 1,
                "probability_id": rng.choice(data["probabilities"])["probability_id"],
                "status_id": rng.choice(data["status_gestions"])["status_id"],
            }
        )
    data["gestions"] = gestions
    return data

