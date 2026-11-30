"use client";

import { useState } from "react";
import { Main, SampleNote } from "@/components/shell/main";
import { PageHeader } from "@/components/shell/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Kpi, KpiGrid } from "@/components/ui/card";
import { Tabs } from "@/components/ui/tabs";
import { Table, TD, TH } from "@/components/ui/table";
import { cn, isNumericCell } from "@/lib/utils";

type View = "subs" | "pay" | "ren";

// Our own SaaS revenue – separate from tenants' books (plan §3.4). Sample data.
const PLANS = [
  { n: "Starter", price: "₹18,000", count: 70, featured: false, inc: "3 users · 1 branch · Sales, POS, Inventory, Finance, GST, reports · 1 industry package" },
  { n: "Business", price: "₹48,000", count: 48, featured: true, inc: "15 users · 3 branches · everything in Starter + Purchase, multi-branch, ERP Studio, workflows" },
  { n: "Enterprise", price: "₹1,20,000", count: 10, featured: false, inc: "Unlimited users & branches · API & webhooks · separate database option · priority support" },
];
const TABLES: Record<View, { cols: string[]; rows: { cells: string[]; status: string; action: string }[] }> = {
  subs: { cols: ["Company", "Plan", "Cycle", "Started", "Renews on", "Amount / year"], rows: [
    { cells: ["ABC Retail Group", "Business", "Annual", "01 Apr 2026", "31 Mar 2027", "₹48,000"], status: "Active", action: "Change plan" },
    { cells: ["Malabar Silks", "Enterprise", "Annual", "15 Jun 2026", "14 Jun 2027", "₹1,20,000"], status: "Active", action: "Change plan" },
    { cells: ["Smart Mobiles Thrissur", "Starter", "Annual", "30 Nov 2026", "14 Dec 2026", "₹18,000"], status: "Trial", action: "Convert to paid" },
    { cells: ["Green Basket Mart", "Business", "Annual", "21 Nov 2025", "20 Nov 2026", "₹48,000"], status: "Past due", action: "Send payment link" },
    { cells: ["Coastal Furnishings", "Starter", "Annual", "03 Oct 2025", "02 Oct 2026", "₹18,000"], status: "Suspended", action: "Reactivate" },
  ] },
  pay: { cols: ["Date", "Invoice", "Company", "Amount + GST", "Method", "Payment ref"], rows: [
    { cells: ["29 Nov 2026", "SUB-INV-0418", "Kerala Fashions", "₹56,640", "UPI", "pay_Nx81Ka2Q"], status: "Paid", action: "View invoice" },
    { cells: ["27 Nov 2026", "SUB-INV-0417", "Malabar Silks (add-on users)", "₹23,600", "NEFT", "UTR 6612 0098"], status: "Paid", action: "View invoice" },
    { cells: ["25 Nov 2026", "SUB-INV-0416", "Hilltop Traders", "₹21,240", "Card", "pay_Nw44Lm0T"], status: "Paid", action: "View invoice" },
    { cells: ["21 Nov 2026", "SUB-INV-0412", "Green Basket Mart", "₹56,640", "Auto-debit", "pay_Nv90Zz7R"], status: "Failed", action: "Retry payment" },
    { cells: ["18 Nov 2026", "SUB-INV-0409", "City Shoe Mart", "₹21,240", "UPI", "pay_Nu12Cd3E"], status: "Pending", action: "Send link" },
  ] },
  ren: { cols: ["Company", "Plan", "Renews on", "Days left", "Amount + GST", "Auto-renew"], rows: [
    { cells: ["Sree Durga Textiles", "Business", "06 Dec 2026", "6", "₹56,640", "On"], status: "Due soon", action: "Send reminder" },
    { cells: ["Hi-Tech Electronics", "Business", "11 Dec 2026", "11", "₹56,640", "Off"], status: "Reminded", action: "Send reminder" },
    { cells: ["Fresh Daily", "Starter", "19 Dec 2026", "19", "₹21,240", "On"], status: "Due soon", action: "Send reminder" },
    { cells: ["Royal Garments", "Enterprise", "28 Dec 2026", "28", "₹1,41,600", "Off"], status: "Due soon", action: "Send reminder" },
  ] },
};
const right = (v: string) => isNumericCell(v) && !/\d{4}$/.test(v);

export function BillingScreen() {
  const [view, setView] = useState<View>("pay");
  const tbl = TABLES[view];
  return (
    <Main className="gap-[18px]">
      <PageHeader
        accent="plat"
        title="Subscriptions & billing"
        description="Annual plans, renewals and every payment received from customers. This is our own revenue – separate from customers’ books."
        iconKey="card"
        crumbs={[{ label: "Platform", href: "/platform/companies" }, { label: "Billing" }]}
        actions={<><Button>Export</Button><Button variant="primary" className="border-plat-600 bg-plat-600 hover:bg-violet-700">+ Manual invoice</Button></>}
      />
      <KpiGrid min={190}>
        <Kpi label="Annual recurring revenue" value="₹47,64,000" note="128 paid subscriptions" />
        <Kpi label="Collected this month" value="₹9,62,880" note="17 payments" noteClass="text-green-700" />
        <Kpi label="Renewals in next 30 days" value="11" note="₹4,26,000 due" noteClass="text-amber-700" />
        <Kpi label="Overdue" value="₹2,41,900" note="5 companies past due" noteClass="text-red-700" />
        <Kpi label="Trials ending this month" value="6" note="Convert to paid" noteClass="text-blue-800" />
      </KpiGrid>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-base font-semibold">Plans</h2><Button size="sm" href="/platform/plans" variant="ghost" className="border-dashed border-violet-400 text-violet-700">Manage plans</Button></div>
        <div className="grid gap-3.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
          {PLANS.map((p) => (
            <Card key={p.n} as="div" className={cn("flex flex-col gap-2.5 p-[18px]", p.featured && "border-plat-600")}>
              <div className="flex items-center justify-between"><span className="text-[17px] font-bold">{p.n}</span><span className="rounded-full bg-plat-50 px-2.5 py-0.5 text-xs font-semibold text-violet-800">{p.count} companies</span></div>
              <div><span className="text-[26px] font-bold">{p.price}</span><span className="text-[13px] text-muted"> / year + GST</span></div>
              <span className="text-[13px] leading-relaxed text-slate-700">{p.inc}</span>
              <div className="mt-auto flex gap-2"><Button size="sm" href="/platform/plans" className="flex-1">Edit plan</Button><Button size="sm" href="/platform/plans" className="flex-1">Features</Button></div>
            </Card>
          ))}
        </div>
      </section>

      <Card className="overflow-hidden">
        <div className="px-3"><Tabs label="Billing records" value={view} onChange={setView} tabs={[{ key: "subs", label: "Subscriptions" }, { key: "pay", label: "Payments & invoices" }, { key: "ren", label: "Upcoming renewals" }]} /></div>
        <Table minWidth={760}>
          <thead><tr>{tbl.cols.map((c, i) => <TH key={c} right={right(tbl.rows[0].cells[i])}>{c}</TH>)}<TH>Status</TH><TH /></tr></thead>
          <tbody>
            {tbl.rows.map((r) => (
              <tr key={r.cells.join()}>
                {r.cells.map((c, i) => <TD key={i} right={right(c)} className={cn(/^SUB-INV/.test(c) && "font-semibold text-violet-700", i === (view === "pay" ? 2 : 0) && "font-semibold")}>{c}</TD>)}
                <TD><StatusBadge status={r.status} /></TD>
                <TD right><Button size="sm" className="border-violet-200 bg-plat-50 text-violet-800">{r.action}</Button></TD>
              </tr>
            ))}
          </tbody>
        </Table>
        <div className="border-t border-slate-100 px-4 py-3"><SampleNote>Prices exclude 18% GST. Failed payments retry automatically for 7 days before the company moves to Past due. Sample data.</SampleNote></div>
      </Card>
    </Main>
  );
}
