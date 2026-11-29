// Fictional regional-bank sample dataset for the Power BI prototype doc.
const col = (name, type, fk) => ({ name, type, fk: fk || null });

export const TABLES = [
  // ---------- PRODUCTS & ACCOUNTS ----------
  {
    id: 'product_types', domain: 'Products & Accounts', name: 'Product Types',
    description: 'Top-level classification of everything the bank offers: deposits, cards, loans, investments.',
    columns: [col('product_type_id', 'int (PK)'), col('name', 'text')],
    rows: [
      { product_type_id: 1, name: 'Deposit Accounts' },
      { product_type_id: 2, name: 'Credit Cards' },
      { product_type_id: 3, name: 'Loans' },
      { product_type_id: 4, name: 'Investment Products' },
    ],
  },
  {
    id: 'product_subtypes', domain: 'Products & Accounts', name: 'Product Subtypes',
    description: 'Specific product lines within a type, e.g. Checking vs. Savings within Deposit Accounts.',
    columns: [col('product_sub_type_id', 'int (PK)'), col('product_type_id', 'int (FK)', 'product_types'), col('name', 'text')],
    rows: [
      { product_sub_type_id: 1, product_type_id: 1, name: 'Checking Account' },
      { product_sub_type_id: 2, product_type_id: 1, name: 'Savings Account' },
      { product_sub_type_id: 3, product_type_id: 2, name: 'Rewards Visa' },
      { product_sub_type_id: 4, product_type_id: 3, name: 'Personal Loan' },
      { product_sub_type_id: 5, product_type_id: 4, name: 'Money Market Fund' },
    ],
  },
  {
    id: 'products', domain: 'Products & Accounts', name: 'Products',
    description: 'One row per account/card/loan a customer holds — the grain most fact tables key off of.',
    columns: [col('product_id', 'int (PK)'), col('product_sub_type_id', 'int (FK)', 'product_subtypes'), col('customer_id', 'int (FK)', 'customers'), col('opened_date', 'date')],
    rows: [
      { product_id: 1, product_sub_type_id: 1, customer_id: 1, opened_date: '2016-03-15' },
      { product_id: 2, product_sub_type_id: 2, customer_id: 1, opened_date: '2018-07-01' },
      { product_id: 3, product_sub_type_id: 3, customer_id: 2, opened_date: '2013-01-10' },
      { product_id: 4, product_sub_type_id: 4, customer_id: 4, opened_date: '2021-02-20' },
      { product_id: 5, product_sub_type_id: 5, customer_id: 5, opened_date: '2016-05-11' },
    ],
  },
  {
    id: 'products_statements', domain: 'Products & Accounts', name: 'Product Statements',
    description: 'Month-end balance snapshot per product — one row per product per statement date. Shown here for a single checking account across five months; the real table carries every product every month.',
    columns: [col('product_id', 'int (FK)', 'products'), col('balance', 'decimal(18,2)'), col('statement_date', 'date')],
    rows: [
      { product_id: 1, balance: '4,820.55', statement_date: '2026-02-28' },
      { product_id: 1, balance: '5,110.20', statement_date: '2026-03-31' },
      { product_id: 1, balance: '4,975.40', statement_date: '2026-04-30' },
      { product_id: 1, balance: '6,230.10', statement_date: '2026-05-31' },
      { product_id: 1, balance: '5,890.75', statement_date: '2026-06-30' },
    ],
  },

  // ---------- CUSTOMERS & ORG ----------
  {
    id: 'customer_types', domain: 'Customers & Org', name: 'Customer Types',
    description: 'Legal nature of the customer relationship.',
    columns: [col('customer_type_id', 'int (PK)'), col('name', 'text')],
    rows: [
      { customer_type_id: 1, name: 'Individual' },
      { customer_type_id: 2, name: 'Small Business' },
      { customer_type_id: 3, name: 'Corporate' },
      { customer_type_id: 4, name: 'Government' },
    ],
  },
  {
    id: 'identity_types', domain: 'Customers & Org', name: 'Identity Types',
    description: 'The kind of document used to verify a customer\'s identity at onboarding (KYC).',
    columns: [col('identity_type_id', 'int (PK)'), col('name', 'text')],
    rows: [
      { identity_type_id: 1, name: 'Passport' },
      { identity_type_id: 2, name: 'National ID Card' },
      { identity_type_id: 3, name: "Driver's License" },
      { identity_type_id: 4, name: 'Resident Permit' },
    ],
  },
  {
    id: 'countries', domain: 'Customers & Org', name: 'Countries',
    description: 'Country of residence for a customer, used for KYC and cross-border reporting.',
    columns: [col('country_id', 'int (PK)'), col('name', 'text')],
    rows: [
      { country_id: 1, name: 'United States' },
      { country_id: 2, name: 'Mexico' },
      { country_id: 3, name: 'Canada' },
      { country_id: 4, name: 'United Kingdom' },
      { country_id: 5, name: 'Spain' },
    ],
  },
  {
    id: 'segments', domain: 'Customers & Org', name: 'Segments',
    description: 'Commercial segmentation used for portfolio reporting and pricing.',
    columns: [col('segment_id', 'int (PK)'), col('name', 'text')],
    rows: [
      { segment_id: 1, name: 'Retail' },
      { segment_id: 2, name: 'Private Banking' },
      { segment_id: 3, name: 'SME' },
      { segment_id: 4, name: 'Corporate' },
      { segment_id: 5, name: 'Mass Affluent' },
    ],
  },
  {
    id: 'units', domain: 'Customers & Org', name: 'Units',
    description: 'Top-level commercial hubs a branch rolls up to.',
    columns: [col('unit_id', 'int (PK)'), col('name', 'text')],
    rows: [
      { unit_id: 1, name: 'Downtown Branch' },
      { unit_id: 2, name: 'Riverside Branch' },
      { unit_id: 3, name: 'Midtown Commercial Center' },
      { unit_id: 4, name: 'North Corporate Hub' },
      { unit_id: 5, name: 'Airport District Branch' },
    ],
  },
  {
    id: 'branches', domain: 'Customers & Org', name: 'Branches',
    description: 'Physical branch locations officers are assigned to, each rolling up to a unit.',
    columns: [col('branch_id', 'int (PK)'), col('unit_id', 'int (FK)', 'units'), col('name', 'text')],
    rows: [
      { branch_id: 1, unit_id: 1, name: 'Downtown Branch – Main St' },
      { branch_id: 2, unit_id: 1, name: 'Downtown Branch – 5th Ave' },
      { branch_id: 3, unit_id: 2, name: 'Riverside Branch' },
      { branch_id: 4, unit_id: 3, name: 'Midtown Commercial Center' },
      { branch_id: 5, unit_id: 4, name: 'North Corporate Hub' },
      { branch_id: 6, unit_id: 5, name: 'Airport District Branch' },
    ],
  },
  {
    id: 'officers', domain: 'Customers & Org', name: 'Officers',
    description: 'Relationship managers and bankers who own the customer relationship, each assigned to a branch.',
    columns: [col('officer_id', 'int (PK)'), col('branch_id', 'int (FK)', 'branches'), col('name', 'text')],
    rows: [
      { officer_id: 1, branch_id: 1, name: 'Emily Carter' },
      { officer_id: 2, branch_id: 3, name: 'Marcus Webb' },
      { officer_id: 3, branch_id: 4, name: 'Priya Nair' },
      { officer_id: 4, branch_id: 5, name: 'Daniel Osei' },
      { officer_id: 5, branch_id: 6, name: 'Sofia Marin' },
    ],
  },
  {
    id: 'customers', domain: 'Customers & Org', name: 'Customers',
    description: 'The bank\'s customers — individuals and businesses — each owned by one officer and one segment, with the identity document and residence used for KYC.',
    columns: [
      col('customer_id', 'int (PK)'), col('joined_date', 'date'), col('birth_date', 'date'), col('name', 'text'),
      col('segment_id', 'int (FK)', 'segments'), col('officer_id', 'int (FK)', 'officers'), col('customer_type_id', 'int (FK)', 'customer_types'),
      col('identity_type_id', 'int (FK)', 'identity_types'), col('resident_country_id', 'int (FK)', 'countries'),
    ],
    rows: [
      { customer_id: 1, joined_date: '2016-03-12', birth_date: '1985-07-22', name: 'Laura Bennett', segment_id: 1, officer_id: 1, customer_type_id: 1, identity_type_id: 3, resident_country_id: 1 },
      { customer_id: 2, joined_date: '2012-11-05', birth_date: '1978-02-14', name: 'James Whitfield', segment_id: 5, officer_id: 1, customer_type_id: 1, identity_type_id: 1, resident_country_id: 4 },
      { customer_id: 3, joined_date: '2019-06-01', birth_date: '–', name: 'Horizon Bakery LLC', segment_id: 3, officer_id: 3, customer_type_id: 2, identity_type_id: 2, resident_country_id: 1 },
      { customer_id: 4, joined_date: '2020-01-18', birth_date: '1990-09-30', name: 'Patricia Alvarez', segment_id: 1, officer_id: 2, customer_type_id: 1, identity_type_id: 2, resident_country_id: 2 },
      { customer_id: 5, joined_date: '2015-04-22', birth_date: '–', name: 'Meridian Freight Corp', segment_id: 4, officer_id: 4, customer_type_id: 3, identity_type_id: 4, resident_country_id: 3 },
    ],
  },

  // ---------- TRANSACTIONS & CURRENCY ----------
  {
    id: 'transaction_types', domain: 'Transactions & Currency', name: 'Transaction Types',
    description: 'The kind of movement recorded against a product.',
    columns: [col('transaction_type_id', 'int (PK)'), col('name', 'text')],
    rows: [
      { transaction_type_id: 1, name: 'Card Purchase' },
      { transaction_type_id: 2, name: 'ATM Withdrawal' },
      { transaction_type_id: 3, name: 'Direct Deposit' },
      { transaction_type_id: 4, name: 'Loan Payment' },
      { transaction_type_id: 5, name: 'Interest Credit' },
    ],
  },
  {
    id: 'currencies', domain: 'Transactions & Currency', name: 'Currencies',
    description: 'Currencies transactions and gestions can be denominated in.',
    columns: [col('currency_id', 'int (PK)'), col('name', 'text')],
    rows: [
      { currency_id: 1, name: 'US Dollar (USD)' },
      { currency_id: 2, name: 'Euro (EUR)' },
      { currency_id: 3, name: 'British Pound (GBP)' },
      { currency_id: 4, name: 'Mexican Peso (MXN)' },
    ],
  },
  {
    id: 'currency_rates', domain: 'Transactions & Currency', name: 'Currency Rates',
    description: 'Daily FX rate to USD, used to convert balances and transactions for consolidated reporting.',
    columns: [col('currency_id', 'int (FK)', 'currencies'), col('rate_date', 'date'), col('rate', 'decimal(10,4)')],
    rows: [
      { currency_id: 1, rate_date: '2026-06-30', rate: '1.0000' },
      { currency_id: 2, rate_date: '2026-06-30', rate: '1.0840' },
      { currency_id: 3, rate_date: '2026-06-30', rate: '1.2690' },
      { currency_id: 4, rate_date: '2026-06-30', rate: '0.0540' },
    ],
  },
  {
    id: 'transactions', domain: 'Transactions & Currency', name: 'Transactions',
    description: 'Every posted movement on a customer\'s account, card, or loan.',
    columns: [col('transaction_id', 'int (PK)'), col('date', 'date'), col('amount', 'decimal(18,2)'), col('product_id', 'int (FK)', 'products'), col('transaction_type_id', 'int (FK)', 'transaction_types'), col('currency_id', 'int (FK)', 'currencies')],
    rows: [
      { transaction_id: 1, date: '2026-06-03', amount: '-84.20', product_id: 3, transaction_type_id: 1, currency_id: 1 },
      { transaction_id: 2, date: '2026-06-05', amount: '-300.00', product_id: 1, transaction_type_id: 2, currency_id: 1 },
      { transaction_id: 3, date: '2026-06-15', amount: '3,200.00', product_id: 1, transaction_type_id: 3, currency_id: 1 },
      { transaction_id: 4, date: '2026-06-20', amount: '-450.00', product_id: 4, transaction_type_id: 4, currency_id: 1 },
      { transaction_id: 5, date: '2026-06-30', amount: '12.35', product_id: 2, transaction_type_id: 5, currency_id: 1 },
    ],
  },

  // ---------- ENGAGEMENT (ACTIVITIES & GESTIONS) ----------
  {
    id: 'motivations', domain: 'Engagement', name: 'Motivations',
    description: 'Why an officer reached out to a customer.',
    columns: [col('motivation_id', 'int (PK)'), col('name', 'text')],
    rows: [
      { motivation_id: 1, name: 'Product Offer' },
      { motivation_id: 2, name: 'Courtesy Call' },
      { motivation_id: 3, name: 'Renewal Reminder' },
      { motivation_id: 4, name: 'Complaint Resolution' },
      { motivation_id: 5, name: 'Cross-sell' },
    ],
  },
  {
    id: 'contact_channels', domain: 'Engagement', name: 'Contact Channels',
    description: 'How the officer contacted the customer.',
    columns: [col('contact_channel_id', 'int (PK)'), col('name', 'text')],
    rows: [
      { contact_channel_id: 1, name: 'Phone' },
      { contact_channel_id: 2, name: 'Email' },
      { contact_channel_id: 3, name: 'Branch Visit' },
      { contact_channel_id: 4, name: 'Video Call' },
      { contact_channel_id: 5, name: 'SMS' },
    ],
  },
  {
    id: 'activities', domain: 'Engagement', name: 'Activities',
    description: 'A logged touchpoint between an officer and a customer.',
    columns: [col('activity_id', 'int (PK)'), col('date', 'date'), col('officer_id', 'int (FK)', 'officers'), col('motivation_id', 'int (FK)', 'motivations'), col('contact_channel_id', 'int (FK)', 'contact_channels')],
    rows: [
      { activity_id: 1, date: '2026-06-02', officer_id: 1, motivation_id: 2, contact_channel_id: 1 },
      { activity_id: 2, date: '2026-06-10', officer_id: 2, motivation_id: 1, contact_channel_id: 2 },
      { activity_id: 3, date: '2026-06-14', officer_id: 3, motivation_id: 5, contact_channel_id: 3 },
      { activity_id: 4, date: '2026-06-18', officer_id: 4, motivation_id: 4, contact_channel_id: 4 },
      { activity_id: 5, date: '2026-06-25', officer_id: 1, motivation_id: 3, contact_channel_id: 5 },
    ],
  },
  {
    id: 'gestion_categories', domain: 'Engagement', name: 'Gestion Categories',
    description: 'Top-level grouping of sales/service opportunities.',
    columns: [col('gestion_category_id', 'int (PK)'), col('name', 'text')],
    rows: [
      { gestion_category_id: 1, name: 'Deposits' },
      { gestion_category_id: 2, name: 'Lending' },
      { gestion_category_id: 3, name: 'Investments' },
      { gestion_category_id: 4, name: 'Cards' },
    ],
  },
  {
    id: 'gestion_types', domain: 'Engagement', name: 'Gestion Types',
    description: 'A specific kind of opportunity within a category.',
    columns: [col('gestion_type_id', 'int (PK)'), col('gestion_category_id', 'int (FK)', 'gestion_categories'), col('name', 'text')],
    rows: [
      { gestion_type_id: 1, gestion_category_id: 1, name: 'New Account Opening' },
      { gestion_type_id: 2, gestion_category_id: 2, name: 'Mortgage Origination' },
      { gestion_type_id: 3, gestion_category_id: 3, name: 'Fund Subscription' },
      { gestion_type_id: 4, gestion_category_id: 4, name: 'Credit Line Increase' },
    ],
  },
  {
    id: 'gestion_subtypes', domain: 'Engagement', name: 'Gestion Subtypes',
    description: 'The exact product variant an opportunity targets.',
    columns: [col('gestion_subtype_id', 'int (PK)'), col('gestion_type_id', 'int (FK)', 'gestion_types'), col('name', 'text')],
    rows: [
      { gestion_subtype_id: 1, gestion_type_id: 1, name: 'Savings Account Opening' },
      { gestion_subtype_id: 2, gestion_type_id: 2, name: '30-Year Fixed Mortgage' },
      { gestion_subtype_id: 3, gestion_type_id: 3, name: 'Money Market Fund Subscription' },
      { gestion_subtype_id: 4, gestion_type_id: 4, name: 'Rewards Visa Limit Increase' },
    ],
  },
  {
    id: 'probabilities', domain: 'Engagement', name: 'Probabilities',
    description: 'Likelihood band assigned to an open opportunity.',
    columns: [col('probability_id', 'int (PK)'), col('name', 'text')],
    rows: [
      { probability_id: 1, name: 'Low' },
      { probability_id: 2, name: 'Medium' },
      { probability_id: 3, name: 'High' },
      { probability_id: 4, name: 'Committed' },
    ],
  },
  {
    id: 'status_gestions', domain: 'Engagement', name: 'Status Gestions',
    description: 'Lifecycle status of an opportunity, with a flag for whether it is a closing state.',
    columns: [col('status_id', 'int (PK)'), col('name', 'text'), col('is_final', 'boolean')],
    rows: [
      { status_id: 1, name: 'Open', is_final: 'false' },
      { status_id: 2, name: 'Won', is_final: 'true' },
      { status_id: 3, name: 'Lost', is_final: 'true' },
      { status_id: 4, name: 'Cancelled', is_final: 'true' },
    ],
  },
  {
    id: 'gestions', domain: 'Engagement', name: 'Gestions (Opportunities / Services)',
    description: 'A sales or service opportunity being tracked through its lifecycle.',
    columns: [col('gestion_id', 'int (PK)'), col('gestion_subtype_id', 'int (FK)', 'gestion_subtypes'), col('date', 'date'), col('amount', 'decimal(18,2)'), col('currency_id', 'int (FK)', 'currencies'), col('probability_id', 'int (FK)', 'probabilities'), col('status_id', 'int (FK)', 'status_gestions')],
    rows: [
      { gestion_id: 1, gestion_subtype_id: 1, date: '2026-06-01', amount: '15,000.00', currency_id: 1, probability_id: 3, status_id: 2 },
      { gestion_id: 2, gestion_subtype_id: 2, date: '2026-06-05', amount: '320,000.00', currency_id: 1, probability_id: 2, status_id: 1 },
      { gestion_id: 3, gestion_subtype_id: 3, date: '2026-06-12', amount: '50,000.00', currency_id: 1, probability_id: 4, status_id: 2 },
      { gestion_id: 4, gestion_subtype_id: 4, date: '2026-06-18', amount: '5,000.00', currency_id: 1, probability_id: 1, status_id: 3 },
      { gestion_id: 5, gestion_subtype_id: 2, date: '2026-06-22', amount: '275,000.00', currency_id: 1, probability_id: 3, status_id: 1 },
    ],
  },
];

export const DOMAINS = ['Products & Accounts', 'Customers & Org', 'Transactions & Currency', 'Engagement'];
