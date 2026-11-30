import type { Metadata } from "next";
import { Plus, Search, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { FlowStrip } from "@/components/shell/flow-strip";
import { Main } from "@/components/shell/main";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { Table, TD, TH } from "@/components/ui/table";

export const metadata: Metadata = { title: "Sales invoice" };

// Sample invoice – replace with GET /api/v1/sales/invoices/{id}
const STEPS = [
  { n: "✓", name: "Draft", sub: "Created by Meera", cls: "bg-green-100 text-green-800" },
  { n: "✓", name: "Submitted", sub: "29 Nov, 10:42", cls: "bg-green-100 text-green-800" },
  { n: "3", name: "Approval", sub: "Waiting: Sales Manager", cls: "bg-brand-600 text-white" },
  { n: "4", name: "Posted", sub: "Stock + journal", cls: "bg-slate-100 text-muted" },
];
const ITEMS = [
  { name: "Cotton Shirt – White", sku: "SHR-WHT · S/M/L/XL matrix", uom: "Carton (24)", qty: "2", rate: "₹16,320", disc: "5%", warn: false, gst: "5%", amt: "₹31,008" },
  { name: "Slim Jeans – Indigo", sku: "JNS-IND-32", uom: "Pcs", qty: "10", rate: "₹1,050", disc: "18% ⚠", warn: true, gst: "5%", amt: "₹9,041" },
  { name: "Kids Tee – Red", sku: "KTS-RED-6Y", uom: "Pcs", qty: "12", rate: "₹245", disc: "—", warn: false, gst: "5%", amt: "₹2,940" },
  { name: "Printed Kurti – Maroon", sku: "KRT-MRN-M", uom: "Pcs", qty: "8", rate: "₹525", disc: "—", warn: false, gst: "5%", amt: "₹4,200" },
];
const LOG = [
  { what: "Sent for credit override approval", who: "System · 10:42 AM" },
  { what: "Submitted for approval", who: "Meera (Sales Staff) · 10:42 AM" },
  { what: "Invoice created as draft", who: "Meera (Sales Staff) · 10:31 AM" },
];

export default function InvoicePage() {
  return (
    <Main className="gap-[18px]">
      <PageHeader
        title="INV-KCH-0144"
        crumbs={[{ label: "Home", href: "/" }, { label: "Sales", href: "/sales" }, { label: "Invoices", href: "/sales/invoices" }, { label: "INV-KCH-0144" }]}
        actions={
          <>
            <Button>Print / PDF</Button>
            <Button>Save draft</Button>
            <Button variant="primary" disabled title="Post is available after approval">Post invoice</Button>
          </>
        }
      />
      <div className="-mt-2"><Badge tone="amber">Pending approval</Badge></div>
      <FlowStrip flow="sales" step={3} />

      <Card as="div" className="px-4 py-3.5">
        <ol aria-label="Document status" className="flex flex-wrap gap-2 text-[13px]">
          {STEPS.map((s) => (
            <li key={s.name} className="flex flex-[1_1_140px] items-center gap-2">
              <span className={`flex h-[26px] w-[26px] items-center justify-center rounded-full text-xs font-bold ${s.cls}`}>{s.n}</span>
              <span className="flex flex-col"><span className="font-semibold">{s.name}</span><span className="text-xs text-muted">{s.sub}</span></span>
            </li>
          ))}
        </ol>
      </Card>

      <div role="alert" className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
        <TriangleAlert size={18} className="mt-px flex-none text-amber-700" aria-hidden="true" />
        <div><strong>Credit limit will be exceeded by ₹23,600.</strong> Outstanding ₹1,75,400 + this invoice ₹48,200 &gt; limit ₹2,00,000. Sent to Sales Manager for credit override approval.</div>
      </div>

      <div className="flex flex-wrap items-start gap-[18px]">
        <div className="flex min-w-0 flex-[3_1_560px] flex-col gap-[18px]">
          <Card className="grid gap-4 p-5" as="section">
            <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
              <div className="flex flex-col gap-1.5 text-[13px] font-semibold">
                <label htmlFor="inv-cust">Customer <span className="text-red-700">*</span></label>
                <div className="flex gap-1.5">
                  <div className="flex min-h-[42px] min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-300 bg-white px-2.5">
                    <Search size={16} className="text-muted" aria-hidden="true" />
                    <input id="inv-cust" defaultValue="Fashion Hub Traders" placeholder="Type name, phone or GSTIN" className="min-w-0 flex-1 text-sm font-normal outline-none" />
                  </div>
                  <button type="button" aria-label="Add new customer" title="Add new customer" className="flex w-11 flex-none items-center justify-center rounded-lg border border-slate-300 bg-white text-brand-700">
                    <Plus size={20} aria-hidden="true" />
                  </button>
                </div>
                <span className="text-xs font-normal text-muted">GSTIN 32ABCDE1234F1Z5 · Wholesale · <Link href="/parties/customers" className="font-semibold text-brand-700">View ledger</Link></span>
              </div>
              <Field label="Invoice date" required><Input defaultValue="29-11-2026" /></Field>
              <Field label="Due date"><Input defaultValue="29-12-2026 (Net 30)" /></Field>
              <Field label="Price list"><Select options={["Wholesale 2026", "Retail"]} /></Field>
              <Field label="Warehouse"><Select options={["Main Warehouse", "Kochi Store"]} /></Field>
              <Field label="Place of supply"><Select options={["32 – Kerala (intra-state)"]} /></Field>
            </div>
          </Card>

          <Card>
            <CardHeader title="Items" right={<span className="text-xs text-muted">Tax recalculated on server when saved</span>} />
            <Table minWidth={720}>
              <thead>
                <tr><TH>Product / variant</TH><TH>UOM</TH><TH right>Qty</TH><TH right>Rate</TH><TH right>Disc.</TH><TH right>GST</TH><TH right>Amount</TH></tr>
              </thead>
              <tbody>
                {ITEMS.map((r) => (
                  <tr key={r.sku}>
                    <TD><div className="font-semibold">{r.name}</div><div className="text-xs text-muted">{r.sku}</div></TD>
                    <TD>{r.uom}</TD>
                    <TD right>{r.qty}</TD>
                    <TD right>{r.rate}</TD>
                    <TD right className={r.warn ? "font-bold text-amber-700" : undefined}>{r.disc}</TD>
                    <TD right>{r.gst}</TD>
                    <TD right className="font-semibold">{r.amt}</TD>
                  </tr>
                ))}
              </tbody>
            </Table>
            <div className="px-5 py-4"><Button variant="ghost" className="border-dashed border-slate-400">+ Add line (scan or search)</Button></div>
          </Card>
        </div>

        <aside className="flex min-w-0 flex-[1_1_280px] flex-col gap-[18px]">
          <Card className="flex flex-col gap-2.5 p-5 text-sm">
            <h2 className="mb-1 text-base font-semibold">Summary</h2>
            <Sum k="Taxable value" v="₹45,905" />
            <Sum k="CGST 2.5%" v="₹1,148" />
            <Sum k="SGST 2.5%" v="₹1,147" />
            <Sum k="Round off" v="₹0" />
            <div className="flex items-baseline justify-between border-t border-dashed border-slate-300 pt-2.5"><span className="font-semibold">Invoice total</span><span className="text-2xl font-bold">₹48,200</span></div>
            <div className="flex justify-between text-[13px]"><span className="text-muted">Paid</span><span>₹0 · Balance ₹48,200</span></div>
          </Card>
          <Card className="flex flex-col gap-3 p-5">
            <h2 className="text-base font-semibold">Activity</h2>
            {LOG.map((g) => (
              <div key={g.what} className="flex gap-2.5 text-[13px]">
                <span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-slate-400" />
                <div><div className="font-semibold">{g.what}</div><div className="text-xs text-muted">{g.who}</div></div>
              </div>
            ))}
          </Card>
        </aside>
      </div>
    </Main>
  );
}

function Sum({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between"><span className="text-muted">{k}</span><span>{v}</span></div>;
}
