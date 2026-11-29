from __future__ import annotations

from datetime import timedelta


def _fixed(schema, table_id):
    table = next(table for table in schema["tables"] if table["id"] == table_id)
    return [dict(row) for row in table.get("fixed_rows", [])]


def _random_date(rng, start, end):
    return start + timedelta(days=rng.randint(0, (end - start).days))


def generate(schema, options, context):
    rng, today = context.rng, context.as_of_date
    data = {"facilities": _fixed(schema, "facilities")}
    facilities = data["facilities"]

    work_centers = []
    for work_center_id in range(1, options["work_centers"] + 1):
        facility = facilities[(work_center_id - 1) % len(facilities)]
        work_centers.append(
            {
                "work_center_id": work_center_id,
                "facility_id": facility["facility_id"],
                "name": f"{facility['code']}-Line-{(work_center_id - 1) // len(facilities) + 1}",
                "daily_capacity": rng.randint(300, 1600),
            }
        )
    data["work_centers"] = work_centers

    statuses = ["Planned", "In Progress", "Completed", "On Hold"]
    orders = []
    for order_id in range(1, options["production_orders"] + 1):
        planned = rng.randint(100, 5000)
        status = rng.choices(statuses, weights=[15, 20, 55, 10])[0]
        completed = planned if status == "Completed" else rng.randint(0, planned)
        start = _random_date(rng, today - timedelta(days=180), today + timedelta(days=15))
        orders.append(
            {
                "production_order_id": order_id,
                "work_center_id": rng.choice(work_centers)["work_center_id"],
                "product_code": f"SKU-{rng.randint(1000, 1099)}",
                "planned_quantity": planned,
                "completed_quantity": completed,
                "status": status,
                "start_date": start.isoformat(),
                "due_date": (start + timedelta(days=rng.randint(2, 30))).isoformat(),
            }
        )
    data["production_orders"] = orders

    reasons = ["Mechanical", "Electrical", "Material shortage", "Changeover", "Quality inspection"]
    events = []
    for event_id in range(1, options["downtime_events"] + 1):
        events.append(
            {
                "downtime_event_id": event_id,
                "work_center_id": rng.choice(work_centers)["work_center_id"],
                "event_date": _random_date(rng, today - timedelta(days=180), today).isoformat(),
                "duration_minutes": rng.randint(10, 720),
                "reason": rng.choice(reasons),
                "planned": rng.random() < 0.3,
            }
        )
    data["downtime_events"] = events
    return data

