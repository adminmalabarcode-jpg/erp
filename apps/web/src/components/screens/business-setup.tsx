"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Main } from "@/components/shell/main";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Input, Switch } from "@/components/ui/form";
import { Table, TD, TH } from "@/components/ui/table";
import { cn } from "@/lib/utils";

type Flags = Record<string, boolean>;
type Business = {
  name: string; kind: string; initials: string; tint: string; pkg: string; adds: string;
  flow: Flags; track: Flags; mods: Flags; approvals: [string, string, string][];
};

// Each company in the tenant runs its own configuration (plan §12 + §6). Sample data.
const BIZ: Record<string, Business> = {
  cloth: { name: "ABC Clothing Pvt Ltd", kind: "Clothing · wholesale + retail", initials: "AC", tint: "#DBEAFE", pkg: "Clothing & apparel · v1.2",
    adds: "Size × colour variants, size charts, carton/box packing, wholesale and retail price lists, size-wise and colour-wise reports.",
    flow: { quote: false, order: true, dn: true, po: true, grn: true, match: true }, track: { variant: true, batch: false, expiry: false, serial: false },
    mods: { pos: true, sales: true, pur: true, stk: true, fin: true, crm: false, wf: true, mfg: false },
    approvals: [["Discount above", "10%", "Sales manager"], ["Credit limit crossed", "Any amount", "Sales manager"], ["Purchase order above", "₹1,00,000", "Branch manager"], ["Stock adjustment above", "10 pcs", "Warehouse manager"]] },
  elec: { name: "ABC Electronics LLP", kind: "Electronics · retail + service", initials: "AE", tint: "#EDE9FE", pkg: "Electronics · v1.0",
    adds: "Serial / IMEI capture at GRN and sale, warranty periods, model variants, repair & return (RMA) tracking.",
    flow: { quote: false, order: false, dn: false, po: true, grn: true, match: true }, track: { variant: true, batch: false, expiry: false, serial: true },
    mods: { pos: true, sales: true, pur: true, stk: true, fin: true, crm: true, wf: true, mfg: false },
    approvals: [["Discount above", "5%", "Store manager"], ["Credit limit crossed", "Any amount", "Owner"], ["Purchase order above", "₹5,00,000", "Owner"], ["Serial write-off", "Any", "Store manager"]] },
  groc: { name: "Fresh Mart", kind: "Grocery · supermarket", initials: "FM", tint: "#DCFCE7", pkg: "Grocery · v1.0",
    adds: "Batch and expiry dates, first-expiry-first-out picking, sale by weight (kg/g), loose and packed units.",
    flow: { quote: false, order: false, dn: false, po: true, grn: true, match: false }, track: { variant: false, batch: true, expiry: true, serial: false },
    mods: { pos: true, sales: true, pur: true, stk: true, fin: true, crm: false, wf: false, mfg: false },
    approvals: [["Discount above", "15%", "Shift supervisor"], ["Expired stock write-off", "Any", "Store manager"], ["Purchase order above", "₹50,000", "Store manager"], ["Price change", "Any", "Category manager"]] },
};
const FLOW_DEF = [["quote", "Start sales with a quotation", "Quotation must be approved before an order is made"], ["order", "Use sales orders", "Reserve stock when an order is confirmed"], ["dn", "Delivery note before invoice", "Goods leave the warehouse on a delivery note; invoice follows"], ["po", "Purchase order required", "Every purchase starts from an approved PO"], ["grn", "Goods receipt before bill", "Bills can only be made from a posted GRN"], ["match", "3-way match (PO · GRN · bill)", "Bill quantity and rate must match within 2%"]];
const TRACK_DEF = [["variant", "Variants (size, colour, model)", "Each combination gets its own SKU and barcode"], ["batch", "Batch / lot numbers", "Capture batch at GRN, pick by batch at sale"], ["expiry", "Expiry dates", "Warn before expiry, sell first-expiry first"], ["serial", "Serial / IMEI numbers", "One serial per unit, checked at sale and return"]];
const MOD_DEF = [["pos", "POS billing", "Counter sales"], ["sales", "Sales", "Quotation to receipt"], ["pur", "Purchase", "Request to payment"], ["stk", "Inventory", "Stock & warehouses"], ["fin", "Finance", "Required by all"], ["crm", "CRM & leads", "Optional"], ["wf", "Workflows", "Approvals & escalation"], ["mfg", "Manufacturing", "Not in plan yet"]];
const TOOLS = [["Form designer", "Add or hide fields on any screen", "/studio/forms"], ["Workflow builder", "Steps, approvers, escalation", "/studio/workflows"], ["Report builder", "Pick data, columns, charts", "/studio/report-builder"], ["Print templates", "Invoice, receipt, label layouts", "/studio/templates"], ["Numbering series", "INV-KCH-0001 per branch & year", "/studio/numbering"], ["Roles & permissions", "Who can view, approve, post", "/studio/roles"]];

export function BusinessSetup() {
  const [biz, setBiz] = useState("cloth");
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const cur = BIZ[biz];
  const value = (group: string, key: string, base: boolean) => overrides[`${biz}.${group}.${key}`] ?? base;
  const flip = (group: string, key: string, v: boolean) => setOverrides({ ...overrides, [`${biz}.${group}.${key}`]: v });
  const changes = Object.keys(overrides).length;

  const toggles = (group: string, defs: string[][], base: Flags) =>
    defs.map(([key, t, d]) => (
      <div key={key} className="flex items-center justify-between gap-3.5 border-t border-slate-100 py-2.5">
        <div className="flex flex-col gap-0.5"><span className="text-sm font-semibold">{t}</span><span className="text-xs text-muted">{d}</span></div>
        <Switch label={t} checked={value(group, key, base[key])} onChange={(v) => flip(group, key, v)} />
      </div>
    ));

  return (
    <Main className="gap-[18px]">
      <PageHeader
        title="Customise each business"
        description="Every company in your account can run a different industry, flow and set of rules – on the same platform, without code."
        iconKey="biz"
        crumbs={[{ label: "Home", href: "/" }, { label: "ERP Studio", href: "/studio" }, { label: "Business setup" }]}
        actions={
          <>
            {changes ? <Badge tone="amber" className="self-center">{changes} unpublished changes</Badge> : null}
            <Button>Preview</Button>
            <Button variant="primary" disabled={!changes}>Validate &amp; publish</Button>
          </>
        }
      />

      <div role="radiogroup" aria-label="Business" className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
        {Object.entries(BIZ).map(([id, b]) => (
          <button key={id} type="button" role="radio" aria-checked={id === biz} onClick={() => setBiz(id)} className={cn("flex items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left", id === biz ? "border-brand-600 bg-brand-50" : "border-line bg-white")}>
            <span className="flex h-[42px] w-[42px] flex-none items-center justify-center rounded-lg text-sm font-bold" style={{ background: b.tint }}>{b.initials}</span>
            <span className="flex flex-col gap-0.5"><span className="text-sm font-bold">{b.name}</span><span className="text-xs text-muted">{b.kind}</span></span>
          </button>
        ))}
        <button type="button" className="flex min-h-[72px] items-center justify-center rounded-xl border-2 border-dashed border-slate-400 bg-white text-sm font-semibold text-brand-700">+ Add another business</button>
      </div>

      <div className="flex flex-wrap items-start gap-[18px]">
        <div className="flex min-w-0 flex-[3_1_560px] flex-col gap-[18px]">
          <Card className="flex flex-col gap-3 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2.5"><h2 className="text-base font-semibold">Industry package</h2><Button size="sm" variant="ghost">Browse packages</Button></div>
            <div className="flex items-start gap-3.5 rounded-lg border border-slate-100 bg-slate-50 p-3.5">
              <Badge tone="green">Installed</Badge>
              <div className="flex flex-col gap-1"><span className="text-[15px] font-bold">{cur.pkg}</span><span className="text-[13px] leading-relaxed text-slate-700">{cur.adds}</span></div>
            </div>
          </Card>
          <Card className="flex flex-col p-5"><h2 className="mb-1.5 text-base font-semibold">How documents flow in this business</h2>{toggles("flow", FLOW_DEF, cur.flow)}</Card>
          <Card className="flex flex-col p-5"><h2 className="mb-1.5 text-base font-semibold">Item tracking</h2>{toggles("track", TRACK_DEF, cur.track)}</Card>
          <Card>
            <CardHeader title="Approval rules" />
            <Table minWidth={520}>
              <thead><tr><TH>When</TH><TH>Limit</TH><TH>Approved by</TH></tr></thead>
              <tbody>{cur.approvals.map(([w, l, b]) => <tr key={w}><TD className="font-semibold">{w}</TD><TD><Input aria-label={`Limit for ${w}`} defaultValue={l} key={biz + w} className="min-h-9 w-[120px]" /></TD><TD>{b}</TD></tr>)}</tbody>
            </Table>
          </Card>
        </div>

        <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-[18px]">
          <Card className="flex flex-col p-5"><h2 className="mb-1.5 text-base font-semibold">Modules for this business</h2>{toggles("mods", MOD_DEF, cur.mods)}</Card>
          <Card className="flex flex-col gap-2 p-5">
            <h2 className="mb-1 text-base font-semibold">Builders</h2>
            {TOOLS.map(([t, d, href]) => (
              <Link key={t} href={href} className="flex min-h-12 items-center justify-between rounded-lg border border-line px-3 hover:bg-slate-50">
                <span className="flex flex-col"><span className="text-sm font-semibold">{t}</span><span className="text-xs text-muted">{d}</span></span>
                <ChevronRight size={16} className="text-muted" aria-hidden="true" />
              </Link>
            ))}
          </Card>
          <p className="text-xs leading-relaxed text-muted">Tenant isolation, balanced journals, locked posted entries and audit logging can’t be switched off by any business.</p>
        </aside>
      </div>
    </Main>
  );
}
