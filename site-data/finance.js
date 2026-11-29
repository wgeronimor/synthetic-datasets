window.SYNTHETIC_DATASET = {
  "id": "finance",
  "name": "Finance",
  "category": "Corporate Finance",
  "summary": "Chart of accounts, cost centers, budgets, and journal entries.",
  "description": "A compact corporate finance dataset for budget-versus-actual and general-ledger analysis.",
  "domains": [
    "Financial Structure",
    "Planning",
    "Actuals"
  ],
  "as_of_date": "2026-11-29",
  "seed": 42,
  "options": {
    "budget_months": 12,
    "journal_entries": 500
  },
  "download_all_path": "output/finance/finance-csv.zip",
  "tables": [
    {
      "id": "chart_of_accounts",
      "domain": "Financial Structure",
      "name": "Chart of Accounts",
      "description": "Accounts used to classify financial postings and budgets.",
      "columns": [
        {
          "name": "account_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "account_code",
          "type": "text"
        },
        {
          "name": "account_name",
          "type": "text"
        },
        {
          "name": "account_type",
          "type": "text"
        }
      ],
      "row_count": 9,
      "preview_rows": [
        {
          "account_id": 1,
          "account_code": "1000",
          "account_name": "Cash",
          "account_type": "Asset"
        },
        {
          "account_id": 2,
          "account_code": "1200",
          "account_name": "Accounts Receivable",
          "account_type": "Asset"
        },
        {
          "account_id": 3,
          "account_code": "2000",
          "account_name": "Accounts Payable",
          "account_type": "Liability"
        },
        {
          "account_id": 4,
          "account_code": "4000",
          "account_name": "Product Revenue",
          "account_type": "Revenue"
        },
        {
          "account_id": 5,
          "account_code": "4100",
          "account_name": "Service Revenue",
          "account_type": "Revenue"
        }
      ],
      "csv_path": "output/finance/csv/chart_of_accounts.csv"
    },
    {
      "id": "cost_centers",
      "domain": "Financial Structure",
      "name": "Cost Centers",
      "description": "Organizational units responsible for budgets and actual spend.",
      "columns": [
        {
          "name": "cost_center_id",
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
          "name": "department",
          "type": "text"
        }
      ],
      "row_count": 6,
      "preview_rows": [
        {
          "cost_center_id": 1,
          "code": "CC-100",
          "name": "Executive Office",
          "department": "Corporate"
        },
        {
          "cost_center_id": 2,
          "code": "CC-200",
          "name": "Sales West",
          "department": "Sales"
        },
        {
          "cost_center_id": 3,
          "code": "CC-210",
          "name": "Sales East",
          "department": "Sales"
        },
        {
          "cost_center_id": 4,
          "code": "CC-300",
          "name": "Operations",
          "department": "Operations"
        },
        {
          "cost_center_id": 5,
          "code": "CC-400",
          "name": "Technology",
          "department": "Technology"
        }
      ],
      "csv_path": "output/finance/csv/cost_centers.csv"
    },
    {
      "id": "budgets",
      "domain": "Planning",
      "name": "Budgets",
      "description": "Monthly planned amounts by account and cost center.",
      "columns": [
        {
          "name": "budget_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "period",
          "type": "date"
        },
        {
          "name": "account_id",
          "type": "integer",
          "references": {
            "table": "chart_of_accounts",
            "column": "account_id"
          }
        },
        {
          "name": "cost_center_id",
          "type": "integer",
          "references": {
            "table": "cost_centers",
            "column": "cost_center_id"
          }
        },
        {
          "name": "amount",
          "type": "decimal"
        },
        {
          "name": "currency",
          "type": "text"
        }
      ],
      "row_count": 432,
      "preview_rows": [
        {
          "budget_id": 1,
          "period": "2026-11-01",
          "account_id": 4,
          "cost_center_id": 1,
          "amount": 216542.17,
          "currency": "USD"
        },
        {
          "budget_id": 2,
          "period": "2026-11-01",
          "account_id": 5,
          "cost_center_id": 1,
          "amount": 229563.01,
          "currency": "USD"
        },
        {
          "budget_id": 3,
          "period": "2026-11-01",
          "account_id": 6,
          "cost_center_id": 1,
          "amount": 70891.93,
          "currency": "USD"
        },
        {
          "budget_id": 4,
          "period": "2026-11-01",
          "account_id": 7,
          "cost_center_id": 1,
          "amount": 75726.9,
          "currency": "USD"
        },
        {
          "budget_id": 5,
          "period": "2026-11-01",
          "account_id": 8,
          "cost_center_id": 1,
          "amount": 112867.68,
          "currency": "USD"
        }
      ],
      "csv_path": "output/finance/csv/budgets.csv"
    },
    {
      "id": "journal_entries",
      "domain": "Actuals",
      "name": "Journal Entries",
      "description": "Synthetic general-ledger postings used for actual financial reporting.",
      "columns": [
        {
          "name": "journal_entry_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "posting_date",
          "type": "date"
        },
        {
          "name": "account_id",
          "type": "integer",
          "references": {
            "table": "chart_of_accounts",
            "column": "account_id"
          }
        },
        {
          "name": "cost_center_id",
          "type": "integer",
          "references": {
            "table": "cost_centers",
            "column": "cost_center_id"
          }
        },
        {
          "name": "amount",
          "type": "decimal"
        },
        {
          "name": "currency",
          "type": "text"
        },
        {
          "name": "description",
          "type": "text"
        }
      ],
      "row_count": 500,
      "preview_rows": [
        {
          "journal_entry_id": 1,
          "posting_date": "2026-01-01",
          "account_id": 6,
          "cost_center_id": 2,
          "amount": -31476.6,
          "currency": "USD",
          "description": "Synthetic posting 00001"
        },
        {
          "journal_entry_id": 2,
          "posting_date": "2026-11-11",
          "account_id": 6,
          "cost_center_id": 6,
          "amount": -7576.78,
          "currency": "USD",
          "description": "Synthetic posting 00002"
        },
        {
          "journal_entry_id": 3,
          "posting_date": "2026-11-21",
          "account_id": 8,
          "cost_center_id": 6,
          "amount": -62485.72,
          "currency": "USD",
          "description": "Synthetic posting 00003"
        },
        {
          "journal_entry_id": 4,
          "posting_date": "2026-07-06",
          "account_id": 9,
          "cost_center_id": 4,
          "amount": -14798.46,
          "currency": "USD",
          "description": "Synthetic posting 00004"
        },
        {
          "journal_entry_id": 5,
          "posting_date": "2026-03-18",
          "account_id": 9,
          "cost_center_id": 2,
          "amount": -19287.75,
          "currency": "USD",
          "description": "Synthetic posting 00005"
        }
      ],
      "csv_path": "output/finance/csv/journal_entries.csv"
    }
  ]
};
