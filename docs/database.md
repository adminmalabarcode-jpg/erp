# Database guide

**Engine:** PostgreSQL 16. **Schema changes:** Alembic migrations in `apps/api/migrations/versions` (never edit an
applied migration; add a new one). **Access:** through the REST API (`/api/v1`, documented at `/api/docs`).

The database does not depend on the web app. Any UI — the current Next.js screens, a mobile app, a desktop POS, a
report tool — talks to the same API. The UI can be replaced at any time without touching data.

## Design rules

1. **Each company's data is fenced off.** Every business table has `tenant_id`. PostgreSQL row-level security is
   *forced* on all of them: a connection sees only the rows of the tenant set by `app.tenant_id` for that transaction,
   and sees nothing if it is not set. Child rows use composite foreign keys `(tenant_id, x_id) → (tenant_id, id)`, so a
   row can never point at another company's row. A test fails if any new table with `tenant_id` lacks forced RLS.
2. **Ledgers are the truth; balances are derived.** Money lives in `journal_lines`, stock in `stock_movements`. Both
   are append-only (database triggers block update/delete). Customer/supplier balances are computed from the
   journal, never stored. `stock_balances` is a running total kept in the same transaction as each movement.
3. **Every journal entry balances.** A deferred constraint trigger checks debits = credits (and ≥ 2 lines) at commit,
   for every writer, not only the API.
4. **Allowed values are enforced.** Statuses, kinds, percentages, quantities and prices have CHECK constraints
   (migration 0002). A barcode can belong to one variant or one pack, never two.
5. **Documents are posted once.** Posting writes the document, stock movements and journal in one transaction; any
   failure rolls everything back. Document numbers come from `document_sequences` with row locks (no gaps from
   races, no duplicates).

## Tables by area

```mermaid
erDiagram
  tenants ||--o{ companies : owns
  companies ||--o{ branches : has
  branches ||--o{ warehouses : has
  companies ||--o{ fiscal_periods : "open/closed months"
  companies ||--o{ accounts : "chart of accounts"
  companies ||--o{ document_sequences : numbering
  tenants ||--o{ roles : defines
  roles ||--o{ users : grants

  units ||--o{ items : "base unit"
  items ||--o{ item_variants : "size x colour (SKU, barcode)"
  items ||--o{ item_units : "packs (box, carton)"
  warehouses ||--o{ stock_balances : holds
  item_variants ||--o{ stock_balances : "on hand, avg cost"
  item_variants ||--o{ stock_movements : "every in/out"

  parties ||--o{ sales_invoices : customer
  sales_invoices ||--|{ sales_invoice_lines : lines
  parties ||--o{ goods_receipts : supplier
  goods_receipts ||--|{ goods_receipt_lines : lines

  journal_entries ||--|{ journal_lines : "balanced lines"
  accounts ||--o{ journal_lines : posted_to
  parties ||--o{ journal_lines : "customer/supplier sub-ledger"
  sales_invoices |o--|| journal_entries : posts
  goods_receipts |o--|| journal_entries : posts
```

| Area | Tables | Notes |
|---|---|---|
| Platform | `tenants` | One row per customer company account (SaaS). Not tenant-scoped. |
| Organisation | `companies`, `branches`, `warehouses`, `fiscal_periods`, `document_sequences` | Posting into a closed period is refused. |
| People & access | `roles`, `users`, `audit_logs` | Permissions are stored on the role; audit log is append-only. |
| Item master | `units`, `items`, `item_variants`, `item_units` | Stock is kept per variant in base units. |
| Parties | `parties` | `kind`: customer, supplier or both. |
| Inventory | `stock_balances`, `stock_movements` | Weighted average cost. Negative stock only where the warehouse allows it. |
| Sales | `sales_invoices`, `sales_invoice_lines` | `client_ref` makes POS retries safe. Approvals for credit limit/discount. |
| Purchase | `goods_receipts`, `goods_receipt_lines` | Posting: Dr Inventory, Cr Goods received not invoiced (per supplier). |
| Finance | `accounts`, `journal_entries`, `journal_lines` | `system_key` marks the accounts the posting engine uses. Control accounts reject manual journals. |

## Using the database outside the app

- **Preferred:** use the API with a user account. It applies permissions, approvals and posting rules.
- **Reporting / BI tools** (Metabase, Power BI, Excel): connect read-only to a replica or a read-only role, and set
  `app.tenant_id` per session; row-level security keeps each company's reports separate. Never write to ledger
  tables directly.
- **Backups:** daily automatic backups plus point-in-time recovery on the hosting provider. The free Render database has
  neither and expires after 30 days — move to a paid plan before real data goes in.
- **A large customer can get its own database:** the same migrations build an identical schema, so one tenant can be
  moved to a dedicated PostgreSQL instance without code changes.

## Adding to the schema

1. Change the models in `apps/api/app/models`.
2. Add a migration in `apps/api/migrations/versions` (copy the style of `0002_integrity.py`). New business tables must
   have `tenant_id`, use `TenantScoped`, and enable + force row-level security in the migration.
3. Add tests; CI runs every migration on a fresh PostgreSQL and the full test suite.
