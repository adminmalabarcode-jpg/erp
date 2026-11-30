import Link from "next/link";
import { Plus } from "lucide-react";
import { Main, SampleNote } from "@/components/shell/main";
import { PageHeader } from "@/components/shell/page-header";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, Kpi, KpiGrid } from "@/components/ui/card";
import { Table, TD, TH } from "@/components/ui/table";

// Sample data – replace with GET /api/v1/dashboard once the API exists.
const KPIS = [
  { label: "Sales today", value: "₹1,84,250", note: "▲ 12% vs yesterday", cls: "text-green-700" },
  { label: "Purchases today", value: "₹62,400", note: "2 GRNs received" },
  { label: "Cash & bank", value: "₹9,42,800", note: "3 accounts" },
  { label: "Receivables", value: "₹4,15,600", note: "₹86,000 overdue", cls: "text-red-700" },
  { label: "Payables", value: "₹2,73,900", note: "₹40,000 due this week", cls: "text-amber-700" },
  { label: "Stock value", value: "₹38,60,000", note: "4,812 SKUs" },
];

const PIPES = [
  {
    title: "Sales in progress", href: "/sales",
    stages: [
      { n: "Quotations", c: "4", note: "open", href: "/sales/quotations", cls: "text-muted" },
      { n: "Orders", c: "6", note: "to deliver", href: "/sales/orders", cls: "text-amber-700" },
      { n: "Deliveries", c: "3", note: "to invoice", href: "/sales/deliveries", cls: "text-amber-700" },
      { n: "Invoices", c: "9", note: "unpaid", href: "/sales/invoices", cls: "text-red-700" },
      { n: "Returns", c: "2", note: "to inspect", href: "/sales/returns", cls: "text-muted" },
    ],
  },
  {
    title: "Purchase in progress", href: "/purchase",
    stages: [
      { n: "Requests", c: "3", note: "to approve", href: "/purchase/requests", cls: "text-amber-700" },
      { n: "POs", c: "5", note: "to receive", href: "/purchase/orders", cls: "text-muted" },
      { n: "GRNs", c: "4", note: "to bill", href: "/purchase/grn", cls: "text-amber-700" },
      { n: "Bills", c: "₹2.7L", note: "due", href: "/purchase/bills", cls: "text-red-700" },
      { n: "Returns", c: "2", note: "open", href: "/purchase/returns", cls: "text-muted" },
    ],
  },
];

const MIX = [
  { n: "Retail counter (POS)", v: "₹1,12,450", d: "38 bills", c: "#2563EB", pct: 61 },
  { n: "Wholesale on credit", v: "₹48,200", d: "1 invoice · Fashion Hub", c: "#0D9488", pct: 26 },
  { n: "Quotation-led", v: "₹23,600", d: "2 invoices", c: "#D97706", pct: 13 },
];

const BARS = [["Mon", 120], ["Tue", 96], ["Wed", 142], ["Thu", 110], ["Fri", 168], ["Sat", 196], ["Sun", 184]] as const;

const APPROVALS = [
  { title: "Discount override 18%", when: "10 min ago", detail: "INV-KCH-0142 · Fashion Hub Traders · limit is 10%" },
  { title: "Purchase order PO-0087", when: "1 h ago", detail: "Tirupur Knits · ₹1,25,000 · 6 items" },
  { title: "Stock adjustment ADJ-019", when: "Today", detail: "Main Warehouse · −14 pcs · damaged" },
];

const DOCS = [
  ["INV-KCH-0145", "Walk-in customer", "POS invoice", "₹3,480", "Posted", "/sales/invoices"],
  ["INV-KCH-0144", "Fashion Hub Traders", "Sales invoice", "₹48,200", "Pending", "/sales/invoices"],
  ["PO-0087", "Tirupur Knits", "Purchase order", "₹1,25,000", "Approved", "/purchase/orders"],
  ["GRN-0061", "Surat Silk Mills", "Goods receipt", "₹62,400", "Posted", "/purchase/grn"],
  ["CN-0012", "Style Point", "Credit note", "₹2,150", "Reversed", "/sales/returns"],
  ["QT-0230", "Kids Corner", "Quotation", "₹18,900", "Draft", "/sales/quotations"],
];

const LOW = [
  { name: "Cotton Shirt · White · L", qty: 4, pct: 13, wh: "Main Warehouse", re: 30 },
  { name: "Slim Jeans · Indigo · 32", qty: 6, pct: 24, wh: "Kochi Store", re: 25 },
  { name: "Kids Tee · Red · 6–7Y", qty: 3, pct: 15, wh: "Kochi Store", re: 20 },
  { name: "Kurti · Maroon · M", qty: 8, pct: 32, wh: "Main Warehouse", re: 25 },
];

export default function DashboardPage() {
  return (
    <Main className="gap-5">
      <PageHeader
        title="Dashboard"
        description="Kochi Branch · Today · All warehouses"
        crumbs={[{ label: "Home" }]}
        actions={
          <>
            <Button href="/sales/pos">Open POS</Button>
            <Button href="/purchase/orders">New purchase</Button>
            <Button href="/sales/invoices/new" variant="primary">
              <Plus size={16} aria-hidden="true" /> New invoice
            </Button>
          </>
        }
      />

      <KpiGrid min={190}>
        {KPIS.map((k) => (
          <Kpi key={k.label} label={k.label} value={k.value} note={k.note} noteClass={k.cls} />
        ))}
      </KpiGrid>

      <div className="flex flex-wrap gap-5">
        {PIPES.map((p) => (
          <Card key={p.title} className="flex min-w-0 flex-[1_1_440px] flex-col gap-3.5 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">{p.title}</h2>
              <Link href={p.href} className="text-[13px] font-semibold text-brand-700">Open</Link>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {p.stages.map((s) => (
                <Link key={s.n} href={s.href} className="flex flex-[1_1_90px] flex-col gap-1 rounded-lg border border-line bg-slate-50 px-3 py-2.5 hover:bg-white">
                  <span className="text-[11px] font-semibold text-muted">{s.n}</span>
                  <span className="text-xl font-bold">{s.c}</span>
                  <span className={`text-[11px] font-semibold ${s.cls}`}>{s.note}</span>
                </Link>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <Card className="flex flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Today’s sales by type</h2>
          <span className="text-[13px] text-muted">Total ₹1,84,250</span>
        </div>
        <div className="flex h-3.5 overflow-hidden rounded-full" role="img" aria-label="Retail 61%, wholesale 26%, quotation-led 13%">
          {MIX.map((m) => (
            <span key={m.n} style={{ width: `${m.pct}%`, background: m.c }} />
          ))}
        </div>
        <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}>
          {MIX.map((m) => (
            <Link key={m.n} href="/sales" className="flex items-start gap-2.5">
              <span className="mt-1 h-3 w-3 flex-none rounded-sm" style={{ background: m.c }} />
              <span className="flex flex-col gap-0.5">
                <span className="text-[13px] font-semibold">{m.n}</span>
                <span className="text-[15px] font-bold">{m.v}</span>
                <span className="text-xs text-muted">{m.d}</span>
              </span>
            </Link>
          ))}
        </div>
      </Card>

      <div className="flex flex-wrap gap-5">
        <Card className="flex min-w-0 flex-[2_1_520px] flex-col gap-4 p-5">
          <h2 className="text-base font-semibold">Sales – last 7 days</h2>
          <div className="flex h-[200px] items-end gap-3.5 border-b border-line pt-2">
            {BARS.map(([d, v], i) => (
              <div key={d} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <span className="text-[11px] text-muted">₹{v}k</span>
                <div className="w-full max-w-11 rounded-t-md" style={{ height: Math.round(v * 0.8), background: i === 6 ? "#2563EB" : "#BFDBFE" }} />
              </div>
            ))}
          </div>
          <div className="-mt-2 flex gap-3.5">
            {BARS.map(([d]) => (
              <span key={d} className="flex-1 text-center text-xs text-muted">{d}</span>
            ))}
          </div>
        </Card>

        <Card className="flex min-w-0 flex-[1_1_300px] flex-col gap-3 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Waiting for your approval</h2>
            <Badge tone="amber">3</Badge>
          </div>
          {APPROVALS.map((a) => (
            <div key={a.title} className="flex flex-col gap-2 rounded-lg border border-line p-3">
              <div className="flex justify-between gap-2">
                <span className="text-sm font-semibold">{a.title}</span>
                <span className="text-xs text-muted">{a.when}</span>
              </div>
              <span className="text-[13px] text-muted">{a.detail}</span>
              <div className="flex gap-2">
                <Button size="sm" variant="success">Approve</Button>
                <Button size="sm">Review</Button>
              </div>
            </div>
          ))}
        </Card>
      </div>

      <div className="flex flex-wrap gap-5">
        <Card className="min-w-0 flex-[2_1_520px]">
          <CardHeader title="Recent documents" />
          <Table minWidth={560}>
            <thead>
              <tr><TH>Document</TH><TH>Party</TH><TH>Type</TH><TH right>Amount</TH><TH>Status</TH></tr>
            </thead>
            <tbody>
              {DOCS.map(([no, party, type, amt, status, href]) => (
                <tr key={no}>
                  <TD><Link href={href} className="font-semibold text-brand-700">{no}</Link></TD>
                  <TD>{party}</TD>
                  <TD className="text-muted">{type}</TD>
                  <TD right>{amt}</TD>
                  <TD><StatusBadge status={status} /></TD>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card className="flex min-w-0 flex-[1_1_300px] flex-col gap-3 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Low stock</h2>
            <Link href="/inventory/stock" className="text-[13px] font-semibold text-brand-700">Inventory</Link>
          </div>
          {LOW.map((s) => (
            <div key={s.name} className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[13px]">
                <span className="font-semibold">{s.name}</span>
                <span className="font-semibold text-red-700">{s.qty} left</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100">
                <div className="h-1.5 rounded-full bg-red-600" style={{ width: `${s.pct}%` }} />
              </div>
              <span className="text-xs text-muted">{s.wh} · reorder at {s.re}</span>
            </div>
          ))}
          <Button href="/purchase/requests" variant="ghost" className="border-dashed border-slate-400">Create purchase request for all</Button>
        </Card>
      </div>
      <SampleNote />
    </Main>
  );
}
