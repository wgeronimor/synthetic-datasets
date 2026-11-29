from __future__ import annotations

from datetime import date, timedelta


def _fixed(schema, table_id):
    table = next(table for table in schema["tables"] if table["id"] == table_id)
    return [dict(row) for row in table.get("fixed_rows", [])]


def _random_date(rng, start, end):
    return start + timedelta(days=rng.randint(0, (end - start).days))


def generate(schema, options, context):
    rng, today = context.rng, context.as_of_date
    accounts = _fixed(schema, "chart_of_accounts")
    cost_centers = _fixed(schema, "cost_centers")
    data = {"chart_of_accounts": accounts, "cost_centers": cost_centers}

    budgets = []
    budget_id = 1
    periods = options["budget_months"]
    for offset in range(periods):
        month = today.month - offset
        year = today.year
        while month <= 0:
            month += 12
            year -= 1
        period = date(year, month, 1).isoformat()
        for center in cost_centers:
            for account in accounts:
                if account["account_type"] in {"Revenue", "Expense"}:
                    budgets.append(
                        {
                            "budget_id": budget_id,
                            "period": period,
                            "account_id": account["account_id"],
                            "cost_center_id": center["cost_center_id"],
                            "amount": round(rng.uniform(10000, 250000), 2),
                            "currency": "USD",
                        }
                    )
                    budget_id += 1
    data["budgets"] = budgets

    entries = []
    for journal_entry_id in range(1, options["journal_entries"] + 1):
        account = rng.choice(accounts)
        amount = round(rng.uniform(25, 75000), 2)
        if account["account_type"] in {"Expense", "Asset"}:
            amount *= -1
        entries.append(
            {
                "journal_entry_id": journal_entry_id,
                "posting_date": _random_date(rng, today - timedelta(days=365), today).isoformat(),
                "account_id": account["account_id"],
                "cost_center_id": rng.choice(cost_centers)["cost_center_id"],
                "amount": amount,
                "currency": "USD",
                "description": f"Synthetic posting {journal_entry_id:05d}",
            }
        )
    data["journal_entries"] = entries
    return data

