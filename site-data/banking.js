window.SYNTHETIC_DATASET = {
  "id": "banking",
  "name": "Banking",
  "category": "Financial Services",
  "summary": "Customers, products, balances, transactions, currencies, officers, and engagement activity.",
  "description": "A relational regional-bank dataset for customer, portfolio, transaction, balance, and sales or service analytics.",
  "domains": [
    "Products & Accounts",
    "Customers & Organization",
    "Transactions & Currency",
    "Engagement"
  ],
  "as_of_date": "2026-11-29",
  "seed": 42,
  "options": {
    "customers": 200,
    "officers": 15,
    "max_products_per_customer": 4,
    "activities": 500,
    "gestions": 300,
    "transactions_per_product": 20,
    "statement_months": 12
  },
  "download_all_path": "output/banking/banking-csv.zip",
  "tables": [
    {
      "id": "product_types",
      "domain": "Products & Accounts",
      "name": "Product Types",
      "description": "Top-level classification of deposits, cards, loans, and investments.",
      "columns": [
        {
          "name": "product_type_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 4,
      "preview_rows": [
        {
          "product_type_id": 1,
          "name": "Deposit Accounts"
        },
        {
          "product_type_id": 2,
          "name": "Credit Cards"
        },
        {
          "product_type_id": 3,
          "name": "Loans"
        },
        {
          "product_type_id": 4,
          "name": "Investment Products"
        }
      ],
      "csv_path": "output/banking/csv/product_types.csv"
    },
    {
      "id": "product_subtypes",
      "domain": "Products & Accounts",
      "name": "Product Subtypes",
      "description": "Specific product lines within each top-level product type.",
      "columns": [
        {
          "name": "product_sub_type_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "product_type_id",
          "type": "integer",
          "references": {
            "table": "product_types",
            "column": "product_type_id"
          }
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 5,
      "preview_rows": [
        {
          "product_sub_type_id": 1,
          "product_type_id": 1,
          "name": "Checking Account"
        },
        {
          "product_sub_type_id": 2,
          "product_type_id": 1,
          "name": "Savings Account"
        },
        {
          "product_sub_type_id": 3,
          "product_type_id": 2,
          "name": "Rewards Visa"
        },
        {
          "product_sub_type_id": 4,
          "product_type_id": 3,
          "name": "Personal Loan"
        },
        {
          "product_sub_type_id": 5,
          "product_type_id": 4,
          "name": "Money Market Fund"
        }
      ],
      "csv_path": "output/banking/csv/product_subtypes.csv"
    },
    {
      "id": "products",
      "domain": "Products & Accounts",
      "name": "Products",
      "description": "One row per account, card, loan, or investment product held by a customer.",
      "columns": [
        {
          "name": "product_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "product_sub_type_id",
          "type": "integer",
          "references": {
            "table": "product_subtypes",
            "column": "product_sub_type_id"
          }
        },
        {
          "name": "customer_id",
          "type": "integer",
          "references": {
            "table": "customers",
            "column": "customer_id"
          }
        },
        {
          "name": "opened_date",
          "type": "date"
        }
      ],
      "row_count": 508,
      "preview_rows": [
        {
          "product_id": 1,
          "product_sub_type_id": 4,
          "customer_id": 1,
          "opened_date": "2015-01-24"
        },
        {
          "product_id": 2,
          "product_sub_type_id": 2,
          "customer_id": 1,
          "opened_date": "2022-04-03"
        },
        {
          "product_id": 3,
          "product_sub_type_id": 1,
          "customer_id": 2,
          "opened_date": "2020-07-25"
        },
        {
          "product_id": 4,
          "product_sub_type_id": 2,
          "customer_id": 2,
          "opened_date": "2015-02-04"
        },
        {
          "product_id": 5,
          "product_sub_type_id": 4,
          "customer_id": 2,
          "opened_date": "2017-05-13"
        }
      ],
      "csv_path": "output/banking/csv/products.csv"
    },
    {
      "id": "products_statements",
      "domain": "Products & Accounts",
      "name": "Product Statements",
      "description": "Month-end balance snapshots for each customer product.",
      "columns": [
        {
          "name": "product_id",
          "type": "integer",
          "primary_key": true,
          "references": {
            "table": "products",
            "column": "product_id"
          }
        },
        {
          "name": "balance",
          "type": "decimal"
        },
        {
          "name": "statement_date",
          "type": "date",
          "primary_key": true
        }
      ],
      "row_count": 5381,
      "preview_rows": [
        {
          "product_id": 1,
          "balance": 10837.89,
          "statement_date": "2025-12-31"
        },
        {
          "product_id": 1,
          "balance": 10257.67,
          "statement_date": "2026-01-31"
        },
        {
          "product_id": 1,
          "balance": 10888.77,
          "statement_date": "2026-02-28"
        },
        {
          "product_id": 1,
          "balance": 11755.19,
          "statement_date": "2026-03-31"
        },
        {
          "product_id": 1,
          "balance": 12292.91,
          "statement_date": "2026-04-30"
        }
      ],
      "csv_path": "output/banking/csv/products_statements.csv"
    },
    {
      "id": "customer_types",
      "domain": "Customers & Organization",
      "name": "Customer Types",
      "description": "Legal nature of a customer relationship.",
      "columns": [
        {
          "name": "customer_type_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 4,
      "preview_rows": [
        {
          "customer_type_id": 1,
          "name": "Individual"
        },
        {
          "customer_type_id": 2,
          "name": "Small Business"
        },
        {
          "customer_type_id": 3,
          "name": "Corporate"
        },
        {
          "customer_type_id": 4,
          "name": "Government"
        }
      ],
      "csv_path": "output/banking/csv/customer_types.csv"
    },
    {
      "id": "identity_types",
      "domain": "Customers & Organization",
      "name": "Identity Types",
      "description": "Documents used to verify customer identity during onboarding.",
      "columns": [
        {
          "name": "identity_type_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 4,
      "preview_rows": [
        {
          "identity_type_id": 1,
          "name": "Passport"
        },
        {
          "identity_type_id": 2,
          "name": "National ID Card"
        },
        {
          "identity_type_id": 3,
          "name": "Driver's License"
        },
        {
          "identity_type_id": 4,
          "name": "Resident Permit"
        }
      ],
      "csv_path": "output/banking/csv/identity_types.csv"
    },
    {
      "id": "countries",
      "domain": "Customers & Organization",
      "name": "Countries",
      "description": "Customer residence countries used for KYC and cross-border reporting.",
      "columns": [
        {
          "name": "country_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 5,
      "preview_rows": [
        {
          "country_id": 1,
          "name": "United States"
        },
        {
          "country_id": 2,
          "name": "Mexico"
        },
        {
          "country_id": 3,
          "name": "Canada"
        },
        {
          "country_id": 4,
          "name": "United Kingdom"
        },
        {
          "country_id": 5,
          "name": "Spain"
        }
      ],
      "csv_path": "output/banking/csv/countries.csv"
    },
    {
      "id": "segments",
      "domain": "Customers & Organization",
      "name": "Segments",
      "description": "Commercial customer segmentation for portfolio reporting and pricing.",
      "columns": [
        {
          "name": "segment_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 5,
      "preview_rows": [
        {
          "segment_id": 1,
          "name": "Retail"
        },
        {
          "segment_id": 2,
          "name": "Private Banking"
        },
        {
          "segment_id": 3,
          "name": "SME"
        },
        {
          "segment_id": 4,
          "name": "Corporate"
        },
        {
          "segment_id": 5,
          "name": "Mass Affluent"
        }
      ],
      "csv_path": "output/banking/csv/segments.csv"
    },
    {
      "id": "units",
      "domain": "Customers & Organization",
      "name": "Units",
      "description": "Top-level commercial hubs to which branches belong.",
      "columns": [
        {
          "name": "unit_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 5,
      "preview_rows": [
        {
          "unit_id": 1,
          "name": "Downtown Branch"
        },
        {
          "unit_id": 2,
          "name": "Riverside Branch"
        },
        {
          "unit_id": 3,
          "name": "Midtown Commercial Center"
        },
        {
          "unit_id": 4,
          "name": "North Corporate Hub"
        },
        {
          "unit_id": 5,
          "name": "Airport District Branch"
        }
      ],
      "csv_path": "output/banking/csv/units.csv"
    },
    {
      "id": "branches",
      "domain": "Customers & Organization",
      "name": "Branches",
      "description": "Physical branch locations assigned to commercial units.",
      "columns": [
        {
          "name": "branch_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "unit_id",
          "type": "integer",
          "references": {
            "table": "units",
            "column": "unit_id"
          }
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 6,
      "preview_rows": [
        {
          "branch_id": 1,
          "unit_id": 1,
          "name": "Downtown Branch – Main St"
        },
        {
          "branch_id": 2,
          "unit_id": 1,
          "name": "Downtown Branch – 5th Ave"
        },
        {
          "branch_id": 3,
          "unit_id": 2,
          "name": "Riverside Branch"
        },
        {
          "branch_id": 4,
          "unit_id": 3,
          "name": "Midtown Commercial Center"
        },
        {
          "branch_id": 5,
          "unit_id": 4,
          "name": "North Corporate Hub"
        }
      ],
      "csv_path": "output/banking/csv/branches.csv"
    },
    {
      "id": "officers",
      "domain": "Customers & Organization",
      "name": "Officers",
      "description": "Relationship managers who own customer relationships and belong to branches.",
      "columns": [
        {
          "name": "officer_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "branch_id",
          "type": "integer",
          "references": {
            "table": "branches",
            "column": "branch_id"
          }
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 15,
      "preview_rows": [
        {
          "officer_id": 1,
          "branch_id": 2,
          "name": "Emily Carter"
        },
        {
          "officer_id": 2,
          "branch_id": 1,
          "name": "Marcus Webb"
        },
        {
          "officer_id": 3,
          "branch_id": 5,
          "name": "Priya Nair"
        },
        {
          "officer_id": 4,
          "branch_id": 3,
          "name": "Daniel Osei"
        },
        {
          "officer_id": 5,
          "branch_id": 2,
          "name": "Sofia Marin"
        }
      ],
      "csv_path": "output/banking/csv/officers.csv"
    },
    {
      "id": "customers",
      "domain": "Customers & Organization",
      "name": "Customers",
      "description": "Individual and organizational customers with ownership, segment, identity, and residence attributes.",
      "columns": [
        {
          "name": "customer_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "joined_date",
          "type": "date"
        },
        {
          "name": "birth_date",
          "type": "date",
          "nullable": true
        },
        {
          "name": "name",
          "type": "text"
        },
        {
          "name": "segment_id",
          "type": "integer",
          "references": {
            "table": "segments",
            "column": "segment_id"
          }
        },
        {
          "name": "officer_id",
          "type": "integer",
          "references": {
            "table": "officers",
            "column": "officer_id"
          }
        },
        {
          "name": "customer_type_id",
          "type": "integer",
          "references": {
            "table": "customer_types",
            "column": "customer_type_id"
          }
        },
        {
          "name": "identity_type_id",
          "type": "integer",
          "references": {
            "table": "identity_types",
            "column": "identity_type_id"
          }
        },
        {
          "name": "resident_country_id",
          "type": "integer",
          "references": {
            "table": "countries",
            "column": "country_id"
          }
        }
      ],
      "row_count": 200,
      "preview_rows": [
        {
          "customer_id": 1,
          "joined_date": "2015-01-24",
          "birth_date": "",
          "name": "Santana-Mills",
          "segment_id": 2,
          "officer_id": 3,
          "customer_type_id": 2,
          "identity_type_id": 2,
          "resident_country_id": 1
        },
        {
          "customer_id": 2,
          "joined_date": "2013-11-21",
          "birth_date": "1993-03-06",
          "name": "Joseph Underwood",
          "segment_id": 4,
          "officer_id": 2,
          "customer_type_id": 1,
          "identity_type_id": 2,
          "resident_country_id": 5
        },
        {
          "customer_id": 3,
          "joined_date": "2017-01-16",
          "birth_date": "1964-12-03",
          "name": "Catherine Rhodes",
          "segment_id": 4,
          "officer_id": 3,
          "customer_type_id": 1,
          "identity_type_id": 1,
          "resident_country_id": 3
        },
        {
          "customer_id": 4,
          "joined_date": "2026-01-07",
          "birth_date": "",
          "name": "Harris, Russo and Patel",
          "segment_id": 5,
          "officer_id": 6,
          "customer_type_id": 3,
          "identity_type_id": 4,
          "resident_country_id": 2
        },
        {
          "customer_id": 5,
          "joined_date": "2018-08-15",
          "birth_date": "1975-03-25",
          "name": "Seth Black",
          "segment_id": 1,
          "officer_id": 2,
          "customer_type_id": 1,
          "identity_type_id": 1,
          "resident_country_id": 3
        }
      ],
      "csv_path": "output/banking/csv/customers.csv"
    },
    {
      "id": "transaction_types",
      "domain": "Transactions & Currency",
      "name": "Transaction Types",
      "description": "Kinds of financial movements posted against products.",
      "columns": [
        {
          "name": "transaction_type_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 5,
      "preview_rows": [
        {
          "transaction_type_id": 1,
          "name": "Card Purchase"
        },
        {
          "transaction_type_id": 2,
          "name": "ATM Withdrawal"
        },
        {
          "transaction_type_id": 3,
          "name": "Direct Deposit"
        },
        {
          "transaction_type_id": 4,
          "name": "Loan Payment"
        },
        {
          "transaction_type_id": 5,
          "name": "Interest Credit"
        }
      ],
      "csv_path": "output/banking/csv/transaction_types.csv"
    },
    {
      "id": "currencies",
      "domain": "Transactions & Currency",
      "name": "Currencies",
      "description": "Currencies used by transactions, rates, and opportunities.",
      "columns": [
        {
          "name": "currency_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 4,
      "preview_rows": [
        {
          "currency_id": 1,
          "name": "US Dollar (USD)"
        },
        {
          "currency_id": 2,
          "name": "Euro (EUR)"
        },
        {
          "currency_id": 3,
          "name": "British Pound (GBP)"
        },
        {
          "currency_id": 4,
          "name": "Mexican Peso (MXN)"
        }
      ],
      "csv_path": "output/banking/csv/currencies.csv"
    },
    {
      "id": "currency_rates",
      "domain": "Transactions & Currency",
      "name": "Currency Rates",
      "description": "Daily exchange rates to USD for consolidated reporting.",
      "columns": [
        {
          "name": "currency_id",
          "type": "integer",
          "primary_key": true,
          "references": {
            "table": "currencies",
            "column": "currency_id"
          }
        },
        {
          "name": "rate_date",
          "type": "date",
          "primary_key": true
        },
        {
          "name": "rate",
          "type": "decimal"
        }
      ],
      "row_count": 124,
      "preview_rows": [
        {
          "currency_id": 1,
          "rate_date": "2026-10-30",
          "rate": 1.001
        },
        {
          "currency_id": 2,
          "rate_date": "2026-10-30",
          "rate": 1.0942
        },
        {
          "currency_id": 3,
          "rate_date": "2026-10-30",
          "rate": 1.2696
        },
        {
          "currency_id": 4,
          "rate_date": "2026-10-30",
          "rate": 0.0544
        },
        {
          "currency_id": 1,
          "rate_date": "2026-10-31",
          "rate": 1.0072
        }
      ],
      "csv_path": "output/banking/csv/currency_rates.csv"
    },
    {
      "id": "transactions",
      "domain": "Transactions & Currency",
      "name": "Transactions",
      "description": "Posted financial movements against customer products.",
      "columns": [
        {
          "name": "transaction_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "date",
          "type": "date"
        },
        {
          "name": "amount",
          "type": "decimal"
        },
        {
          "name": "product_id",
          "type": "integer",
          "references": {
            "table": "products",
            "column": "product_id"
          }
        },
        {
          "name": "transaction_type_id",
          "type": "integer",
          "references": {
            "table": "transaction_types",
            "column": "transaction_type_id"
          }
        },
        {
          "name": "currency_id",
          "type": "integer",
          "references": {
            "table": "currencies",
            "column": "currency_id"
          }
        }
      ],
      "row_count": 5049,
      "preview_rows": [
        {
          "transaction_id": 1,
          "date": "2018-01-14",
          "amount": 373.28,
          "product_id": 1,
          "transaction_type_id": 5,
          "currency_id": 1
        },
        {
          "transaction_id": 2,
          "date": "2021-10-14",
          "amount": 2735.84,
          "product_id": 1,
          "transaction_type_id": 5,
          "currency_id": 1
        },
        {
          "transaction_id": 3,
          "date": "2021-07-17",
          "amount": 866.21,
          "product_id": 1,
          "transaction_type_id": 5,
          "currency_id": 1
        },
        {
          "transaction_id": 4,
          "date": "2015-06-23",
          "amount": 3304.77,
          "product_id": 1,
          "transaction_type_id": 3,
          "currency_id": 1
        },
        {
          "transaction_id": 5,
          "date": "2018-06-17",
          "amount": 2832.22,
          "product_id": 1,
          "transaction_type_id": 5,
          "currency_id": 1
        }
      ],
      "csv_path": "output/banking/csv/transactions.csv"
    },
    {
      "id": "motivations",
      "domain": "Engagement",
      "name": "Motivations",
      "description": "Reasons why an officer contacted a customer.",
      "columns": [
        {
          "name": "motivation_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 5,
      "preview_rows": [
        {
          "motivation_id": 1,
          "name": "Product Offer"
        },
        {
          "motivation_id": 2,
          "name": "Courtesy Call"
        },
        {
          "motivation_id": 3,
          "name": "Renewal Reminder"
        },
        {
          "motivation_id": 4,
          "name": "Complaint Resolution"
        },
        {
          "motivation_id": 5,
          "name": "Cross-sell"
        }
      ],
      "csv_path": "output/banking/csv/motivations.csv"
    },
    {
      "id": "contact_channels",
      "domain": "Engagement",
      "name": "Contact Channels",
      "description": "Channels used for customer contact.",
      "columns": [
        {
          "name": "contact_channel_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 5,
      "preview_rows": [
        {
          "contact_channel_id": 1,
          "name": "Phone"
        },
        {
          "contact_channel_id": 2,
          "name": "Email"
        },
        {
          "contact_channel_id": 3,
          "name": "Branch Visit"
        },
        {
          "contact_channel_id": 4,
          "name": "Video Call"
        },
        {
          "contact_channel_id": 5,
          "name": "SMS"
        }
      ],
      "csv_path": "output/banking/csv/contact_channels.csv"
    },
    {
      "id": "activities",
      "domain": "Engagement",
      "name": "Activities",
      "description": "Logged customer touchpoints performed by officers.",
      "columns": [
        {
          "name": "activity_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "date",
          "type": "date"
        },
        {
          "name": "officer_id",
          "type": "integer",
          "references": {
            "table": "officers",
            "column": "officer_id"
          }
        },
        {
          "name": "motivation_id",
          "type": "integer",
          "references": {
            "table": "motivations",
            "column": "motivation_id"
          }
        },
        {
          "name": "contact_channel_id",
          "type": "integer",
          "references": {
            "table": "contact_channels",
            "column": "contact_channel_id"
          }
        }
      ],
      "row_count": 500,
      "preview_rows": [
        {
          "activity_id": 1,
          "date": "2026-11-09",
          "officer_id": 8,
          "motivation_id": 1,
          "contact_channel_id": 1
        },
        {
          "activity_id": 2,
          "date": "2026-08-24",
          "officer_id": 4,
          "motivation_id": 5,
          "contact_channel_id": 4
        },
        {
          "activity_id": 3,
          "date": "2026-01-21",
          "officer_id": 12,
          "motivation_id": 3,
          "contact_channel_id": 4
        },
        {
          "activity_id": 4,
          "date": "2026-03-17",
          "officer_id": 13,
          "motivation_id": 1,
          "contact_channel_id": 3
        },
        {
          "activity_id": 5,
          "date": "2026-03-11",
          "officer_id": 14,
          "motivation_id": 5,
          "contact_channel_id": 4
        }
      ],
      "csv_path": "output/banking/csv/activities.csv"
    },
    {
      "id": "gestion_categories",
      "domain": "Engagement",
      "name": "Gestion Categories",
      "description": "Top-level groupings of sales and service opportunities.",
      "columns": [
        {
          "name": "gestion_category_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 4,
      "preview_rows": [
        {
          "gestion_category_id": 1,
          "name": "Deposits"
        },
        {
          "gestion_category_id": 2,
          "name": "Lending"
        },
        {
          "gestion_category_id": 3,
          "name": "Investments"
        },
        {
          "gestion_category_id": 4,
          "name": "Cards"
        }
      ],
      "csv_path": "output/banking/csv/gestion_categories.csv"
    },
    {
      "id": "gestion_types",
      "domain": "Engagement",
      "name": "Gestion Types",
      "description": "Specific opportunity types within engagement categories.",
      "columns": [
        {
          "name": "gestion_type_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "gestion_category_id",
          "type": "integer",
          "references": {
            "table": "gestion_categories",
            "column": "gestion_category_id"
          }
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 4,
      "preview_rows": [
        {
          "gestion_type_id": 1,
          "gestion_category_id": 1,
          "name": "New Account Opening"
        },
        {
          "gestion_type_id": 2,
          "gestion_category_id": 2,
          "name": "Mortgage Origination"
        },
        {
          "gestion_type_id": 3,
          "gestion_category_id": 3,
          "name": "Fund Subscription"
        },
        {
          "gestion_type_id": 4,
          "gestion_category_id": 4,
          "name": "Credit Line Increase"
        }
      ],
      "csv_path": "output/banking/csv/gestion_types.csv"
    },
    {
      "id": "gestion_subtypes",
      "domain": "Engagement",
      "name": "Gestion Subtypes",
      "description": "Exact product variants targeted by opportunities.",
      "columns": [
        {
          "name": "gestion_subtype_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "gestion_type_id",
          "type": "integer",
          "references": {
            "table": "gestion_types",
            "column": "gestion_type_id"
          }
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 4,
      "preview_rows": [
        {
          "gestion_subtype_id": 1,
          "gestion_type_id": 1,
          "name": "Savings Account Opening"
        },
        {
          "gestion_subtype_id": 2,
          "gestion_type_id": 2,
          "name": "30-Year Fixed Mortgage"
        },
        {
          "gestion_subtype_id": 3,
          "gestion_type_id": 3,
          "name": "Money Market Fund Subscription"
        },
        {
          "gestion_subtype_id": 4,
          "gestion_type_id": 4,
          "name": "Rewards Visa Limit Increase"
        }
      ],
      "csv_path": "output/banking/csv/gestion_subtypes.csv"
    },
    {
      "id": "probabilities",
      "domain": "Engagement",
      "name": "Probabilities",
      "description": "Likelihood bands assigned to open opportunities.",
      "columns": [
        {
          "name": "probability_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "name",
          "type": "text"
        }
      ],
      "row_count": 4,
      "preview_rows": [
        {
          "probability_id": 1,
          "name": "Low"
        },
        {
          "probability_id": 2,
          "name": "Medium"
        },
        {
          "probability_id": 3,
          "name": "High"
        },
        {
          "probability_id": 4,
          "name": "Committed"
        }
      ],
      "csv_path": "output/banking/csv/probabilities.csv"
    },
    {
      "id": "status_gestions",
      "domain": "Engagement",
      "name": "Gestion Statuses",
      "description": "Lifecycle status of an opportunity and whether it is final.",
      "columns": [
        {
          "name": "status_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "name",
          "type": "text"
        },
        {
          "name": "is_final",
          "type": "boolean"
        }
      ],
      "row_count": 4,
      "preview_rows": [
        {
          "status_id": 1,
          "name": "Open",
          "is_final": false
        },
        {
          "status_id": 2,
          "name": "Won",
          "is_final": true
        },
        {
          "status_id": 3,
          "name": "Lost",
          "is_final": true
        },
        {
          "status_id": 4,
          "name": "Cancelled",
          "is_final": true
        }
      ],
      "csv_path": "output/banking/csv/status_gestions.csv"
    },
    {
      "id": "gestions",
      "domain": "Engagement",
      "name": "Gestions (Opportunities / Services)",
      "description": "Sales or service opportunities tracked through a lifecycle.",
      "columns": [
        {
          "name": "gestion_id",
          "type": "integer",
          "primary_key": true
        },
        {
          "name": "gestion_subtype_id",
          "type": "integer",
          "references": {
            "table": "gestion_subtypes",
            "column": "gestion_subtype_id"
          }
        },
        {
          "name": "date",
          "type": "date"
        },
        {
          "name": "amount",
          "type": "decimal"
        },
        {
          "name": "currency_id",
          "type": "integer",
          "references": {
            "table": "currencies",
            "column": "currency_id"
          }
        },
        {
          "name": "probability_id",
          "type": "integer",
          "references": {
            "table": "probabilities",
            "column": "probability_id"
          }
        },
        {
          "name": "status_id",
          "type": "integer",
          "references": {
            "table": "status_gestions",
            "column": "status_id"
          }
        }
      ],
      "row_count": 300,
      "preview_rows": [
        {
          "gestion_id": 1,
          "gestion_subtype_id": 3,
          "date": "2026-01-31",
          "amount": 97498.13,
          "currency_id": 1,
          "probability_id": 3,
          "status_id": 4
        },
        {
          "gestion_id": 2,
          "gestion_subtype_id": 1,
          "date": "2026-02-09",
          "amount": 38372.96,
          "currency_id": 1,
          "probability_id": 4,
          "status_id": 2
        },
        {
          "gestion_id": 3,
          "gestion_subtype_id": 4,
          "date": "2026-11-25",
          "amount": 52269.79,
          "currency_id": 1,
          "probability_id": 4,
          "status_id": 1
        },
        {
          "gestion_id": 4,
          "gestion_subtype_id": 3,
          "date": "2026-06-28",
          "amount": 181986.53,
          "currency_id": 1,
          "probability_id": 4,
          "status_id": 2
        },
        {
          "gestion_id": 5,
          "gestion_subtype_id": 4,
          "date": "2026-09-01",
          "amount": 146627.7,
          "currency_id": 1,
          "probability_id": 1,
          "status_id": 2
        }
      ],
      "csv_path": "output/banking/csv/gestions.csv"
    }
  ]
};
