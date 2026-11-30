# Universal ERP – API

FastAPI + SQLAlchemy 2 + PostgreSQL 16. One modular service (plan §6), all routes under `/api/v1`, OpenAPI docs at `/api/docs`.

## Run

```bash
docker compose up --build                     # from the repository root
docker compose exec api python -m app.seed    # demo data
```

Without Docker: create the role and database from `infrastructure/postgres/init.sql`, copy `.env.example` to `.env`, then:

```bash
pip install -r requirements-dev.txt
alembic upgrade head
uvicorn app.main:app --reload
pytest                    # database tests run when ERP_DATABASE_URL is set
```

## How data is protected

- **Tenants:** every business table has `tenant_id`, forced PostgreSQL row-level security, and tenant-aware composite
  foreign keys. Each request sets `app.tenant_id` for its own transaction only. The app must connect as a
  **non-superuser** role (a test fails otherwise).
- **Ledgers:** stock movements, journal lines and audit logs cannot be updated or deleted (database triggers).
  Corrections are reversals.
- **Posting:** one transaction per request. Stock rows are locked while they are changed, so the last piece can't be
  sold twice. A failure rolls back stock, journal and document together.
- **Approvals:** credit-limit breaches and discounts above the company limit hold the invoice for approval by a
  different user with `sales.approve`.
- **POS:** `POST /sales/pos-checkout` is idempotent on `client_ref`, so a retry after a dropped connection never
  bills twice.

## Main endpoints

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/login`, `GET /auth/me` |
| Masters | `/org/*`, `/units`, `/items`, `/items/barcode/{code}`, `/items/import/check`, `/items/import`, `/parties` |
| Sales | `/sales/invoices` (+ `/post`, `/approve`), `/sales/pos-checkout`, `/sales/receipts` |
| Purchase | `/purchase/grns` (+ `/post`) |
| Inventory | `/inventory/balances` |
| Finance | `/finance/accounts`, `/finance/journals` (+ `/reverse`), `/finance/trial-balance` |
| Platform | `POST /platform/tenants` (needs the `X-Platform-Key` header) |
