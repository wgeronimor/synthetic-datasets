window.SYNTHETIC_DATASET = {
  "id": "operations",
  "name": "Operations",
  "category": "Business Operations",
  "summary": "Facilities, work centers, production orders, capacity, and downtime events.",
  "description": "A compact manufacturing operations dataset for throughput, schedule attainment, capacity, and reliability analysis.",
  "domains": [
    "Organization & Capacity",
    "Production",
    "Reliability"
  ],
  "as_of_date": "2026-11-29",
  "seed": 42,
  "options": {
    "work_centers": 12,
    "production_orders": 250,
    "downtime_events": 100
  },
  "download_all_path": "output/operations/operations-csv.zip",
  "tables": [
    {
      "id": "facilities",
      "domain": "Organization & Capacity",
      "name": "Facilities",
      "description": "Manufacturing sites that contain one or more work centers.",
      "columns": [
        {
          "name": "facility_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "code",
          "type": "text"
        },
        {
          "name": "name",
          "type": "text"
        },
        {
          "name": "region",
          "type": "text"
        }
      ],
      "row_count": 4,
      "preview_rows": [
        {
          "facility_id": 1,
          "code": "VAN",
          "name": "Vancouver Plant",
          "region": "West"
        },
        {
          "facility_id": 2,
          "code": "CAL",
          "name": "Calgary Plant",
          "region": "Prairies"
        },
        {
          "facility_id": 3,
          "code": "TOR",
          "name": "Toronto Plant",
          "region": "Central"
        },
        {
          "facility_id": 4,
          "code": "MTL",
          "name": "Montreal Plant",
          "region": "East"
        }
      ],
      "csv_path": "output/operations/csv/facilities.csv"
    },
    {
      "id": "work_centers",
      "domain": "Organization & Capacity",
      "name": "Work Centers",
      "description": "Production lines with a defined daily output capacity.",
      "columns": [
        {
          "name": "work_center_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "facility_id",
          "type": "integer",
          "references": {
            "table": "facilities",
            "column": "facility_id"
          }
        },
        {
          "name": "name",
          "type": "text"
        },
        {
          "name": "daily_capacity",
          "type": "integer"
        }
      ],
      "row_count": 12,
      "preview_rows": [
        {
          "work_center_id": 1,
          "facility_id": 1,
          "name": "VAN-Line-1",
          "daily_capacity": 409
        },
        {
          "work_center_id": 2,
          "facility_id": 2,
          "name": "CAL-Line-1",
          "daily_capacity": 446
        },
        {
          "work_center_id": 3,
          "facility_id": 3,
          "name": "TOR-Line-1",
          "daily_capacity": 1162
        },
        {
          "work_center_id": 4,
          "facility_id": 4,
          "name": "MTL-Line-1",
          "daily_capacity": 1142
        },
        {
          "work_center_id": 5,
          "facility_id": 1,
          "name": "VAN-Line-2",
          "daily_capacity": 1457
        }
      ],
      "csv_path": "output/operations/csv/work_centers.csv"
    },
    {
      "id": "production_orders",
      "domain": "Production",
      "name": "Production Orders",
      "description": "Planned work assigned to a work center with quantity and schedule progress.",
      "columns": [
        {
          "name": "production_order_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "work_center_id",
          "type": "integer",
          "references": {
            "table": "work_centers",
            "column": "work_center_id"
          }
        },
        {
          "name": "product_code",
          "type": "text"
        },
        {
          "name": "planned_quantity",
          "type": "integer"
        },
        {
          "name": "completed_quantity",
          "type": "integer"
        },
        {
          "name": "status",
          "type": "text"
        },
        {
          "name": "start_date",
          "type": "date"
        },
        {
          "name": "due_date",
          "type": "date"
        }
      ],
      "row_count": 250,
      "preview_rows": [
        {
          "production_order_id": 1,
          "work_center_id": 8,
          "product_code": "SKU-1098",
          "planned_quantity": 4842,
          "completed_quantity": 3431,
          "status": "In Progress",
          "start_date": "2026-10-20",
          "due_date": "2026-11-19"
        },
        {
          "production_order_id": 2,
          "work_center_id": 6,
          "product_code": "SKU-1089",
          "planned_quantity": 4948,
          "completed_quantity": 4948,
          "status": "Completed",
          "start_date": "2026-08-03",
          "due_date": "2026-08-30"
        },
        {
          "production_order_id": 3,
          "work_center_id": 11,
          "product_code": "SKU-1005",
          "planned_quantity": 3753,
          "completed_quantity": 3753,
          "status": "Completed",
          "start_date": "2026-07-06",
          "due_date": "2026-07-17"
        },
        {
          "production_order_id": 4,
          "work_center_id": 8,
          "product_code": "SKU-1016",
          "planned_quantity": 3267,
          "completed_quantity": 3267,
          "status": "Completed",
          "start_date": "2026-06-13",
          "due_date": "2026-07-12"
        },
        {
          "production_order_id": 5,
          "work_center_id": 9,
          "product_code": "SKU-1042",
          "planned_quantity": 2993,
          "completed_quantity": 304,
          "status": "On Hold",
          "start_date": "2026-08-24",
          "due_date": "2026-09-09"
        }
      ],
      "csv_path": "output/operations/csv/production_orders.csv"
    },
    {
      "id": "downtime_events",
      "domain": "Reliability",
      "name": "Downtime Events",
      "description": "Planned and unplanned interruptions recorded against work centers.",
      "columns": [
        {
          "name": "downtime_event_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "work_center_id",
          "type": "integer",
          "references": {
            "table": "work_centers",
            "column": "work_center_id"
          }
        },
        {
          "name": "event_date",
          "type": "date"
        },
        {
          "name": "duration_minutes",
          "type": "integer"
        },
        {
          "name": "reason",
          "type": "text"
        },
        {
          "name": "planned",
          "type": "boolean"
        }
      ],
      "row_count": 100,
      "preview_rows": [
        {
          "downtime_event_id": 1,
          "work_center_id": 1,
          "event_date": "2026-07-11",
          "duration_minutes": 517,
          "reason": "Quality inspection",
          "planned": true
        },
        {
          "downtime_event_id": 2,
          "work_center_id": 1,
          "event_date": "2026-10-08",
          "duration_minutes": 597,
          "reason": "Changeover",
          "planned": false
        },
        {
          "downtime_event_id": 3,
          "work_center_id": 12,
          "event_date": "2026-06-20",
          "duration_minutes": 604,
          "reason": "Electrical",
          "planned": false
        },
        {
          "downtime_event_id": 4,
          "work_center_id": 10,
          "event_date": "2026-08-20",
          "duration_minutes": 657,
          "reason": "Mechanical",
          "planned": false
        },
        {
          "downtime_event_id": 5,
          "work_center_id": 5,
          "event_date": "2026-10-10",
          "duration_minutes": 467,
          "reason": "Mechanical",
          "planned": false
        }
      ],
      "csv_path": "output/operations/csv/downtime_events.csv"
    }
  ]
};
