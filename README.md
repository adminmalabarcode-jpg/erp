# Universal ERP

Multi-tenant SaaS ERP – industry-neutral core with a Clothing (wholesale + retail) package first.
This repository follows the *Universal ERP – Master Project Plan* (v1.0).

**Current status:** Phase 2 – Next.js frontend (`apps/web`) plus a FastAPI + PostgreSQL backend (`apps/api`) with tenant
row-level security, auth, items/barcodes, GRN and sales posting (stock + journals), POS checkout and a trial balance.
Signed in, the POS, Stock on hand and Items screens use real data; every other screen still shows sample data.
Without an API address the web app runs on sample data only (that is what the GitHub Pages preview shows).

## Run it

Requirements: Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run typecheck
```

### Backend + database

Requirements: Docker. See [`apps/api/README.md`](apps/api/README.md) for details.

```bash
docker compose up --build                       # PostgreSQL + API on http://localhost:8000 (docs: /api/docs)
docker compose exec api python -m app.seed      # demo company: account abc-retail, anil@abcretail.in / Demo@12345
NEXT_PUBLIC_API_URL=http://localhost:8000 npm run dev   # then sign in at /login
```

## Live preview (GitHub Pages)

`.github/workflows/deploy-pages.yml` builds the app as a static site on every push to `main` and publishes it to
GitHub Pages at `https://adminmalabarcode-jpg.github.io/erp/`.

One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
GitHub Pages only hosts the static frontend. To use real data there, host the API somewhere (any Docker host with
PostgreSQL), add the Pages address to `ERP_CORS_ORIGINS`, and set the repository variable **`ERP_API_URL`**
(Settings → Secrets and variables → Actions → Variables) to the API address.
Pages on a private repository needs a paid GitHub plan; otherwise make the repository public.

## What's inside

```
apps/web/                      Next.js 15 · TypeScript · Tailwind CSS 4 · Lucide icons
  src/app/
    (erp)/                     Tenant app – module sidebar + top bar
      page.tsx                 Dashboard
      [module]/page.tsx        Module home: one box per feature (Sales, Purchase, Inventory, …)
      [module]/[feature]/      Generic list + detail screen for 40+ features
      sales/invoices/new       Sales invoice form (credit check, approval, GST summary)
      inventory/stock          Stock on hand with size × colour matrix
      inventory/items/new      Item form – barcode (EAN-13), units & packing, variants, pricing, accounts
      inventory/items/import   Item import – Excel/CSV, Tally/Busy/Marg/SQL, other ERP exports
      parties/customers|suppliers  Party profile, ageing, ledger statement
      finance/accounts         Chart of accounts + new ledger + periods
      finance/ledgers          Ledger view, trial balance & book checks, journal entry
      reports                  Report centre (8 categories, every transaction)
      studio/business          Per-business configuration: package, flow rules, tracking, modules, approvals
    (focus)/                   Full-screen tasks without sidebar
      sales/pos                POS billing (barcode scan, cart, GST, payment methods)
      studio/forms             No-code form designer
    platform/                  SaaS operator console (separate violet shell)
      companies                Register companies, licences, per-company entitlements & limits
      billing                  Plans, annual subscriptions, payments, renewals
      [feature]                Plans, industry packages, support access, platform health
  src/components/
    ui/                        Button, Badge, Card/KPI, form controls, Table, Tabs, Barcode
    shell/                     Sidebar, Topbar, PageHeader, FlowStrip
    records/                   RecordListPage (shared list + detail), HubPage (module home)
    screens/                   The custom screens listed above
  src/lib/
    features.ts                Data for every list + detail screen (columns, sample rows, actions)
    hubs.ts                    Module home pages and their boxes
    nav.ts                     Sidebar modules and the Sales / Purchase document flows
    status.ts                  One colour per document state (Draft, Pending, Posted, Reversed…)
    barcode.ts                 EAN-13 check digit, validation, bar pattern and generator
```

## Design rules carried into code

- Sidebar shows modules only; each module opens a home page of boxes, and each box opens one feature.
- Sales flow: Quotation → Order → Delivery → Invoice → Receipt → Return. Purchase flow: Request → PO → GRN → Bill → Payment → Return.
  Document screens show a slim flow strip with the current step, and the detail panel offers the next step.
- Status colours are shared app-wide (`lib/status.ts`); amounts and quantities right-align automatically.
- Touch targets ≥ 44 px, real buttons and links, labelled inputs, keyboard-friendly POS.
- Layouts wrap for small screens; wide tables scroll inside their card.

## Next steps (plan §20)

1. Wire the remaining screens to the API (quotations, orders, purchase orders, returns, parties, ledgers, reports).
2. Purchase invoices with GRN matching, returns and credit notes; stock transfers and counts.
3. Offline POS queue (the checkout is already idempotent on `client_ref`), receipt printing.
4. Hosting: managed PostgreSQL, API container, secrets, backups; then the SaaS licensing screens on real data.
