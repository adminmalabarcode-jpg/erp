"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Main } from "@/components/shell/main";
import { PageHeader } from "@/components/shell/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Kpi, KpiGrid } from "@/components/ui/card";
import { Field, Input, Select, Switch } from "@/components/ui/form";
import { Pills } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type Plan = "Starter" | "Business" | "Enterprise";
type Tenant = { name: string; short: string; owner: string; industry: string; since: string; plan: Plan; status: string; users: string; renew: string; key: string; companies: string };

// Plan entitlements (plan §3.3 – plan_features). Sample values.
const PLANS: Record<Plan, { limits: [string, string][]; mods: string[] }> = {
  Starter: { limits: [["Max users", "3"], ["Max branches", "1"], ["Max warehouses", "1"], ["File storage", "5 GB"], ["API calls", "—"]], mods: ["sales", "pos", "stk", "fin", "gst", "rep", "pkg"] },
  Business: { limits: [["Max users", "15"], ["Max branches", "3"], ["Max warehouses", "5"], ["File storage", "20 GB"], ["API calls", "50,000 / month"]], mods: ["sales", "pos", "pur", "stk", "fin", "gst", "rep", "stu", "wf", "mb", "pkg"] },
  Enterprise: { limits: [["Max users", "Unlimited"], ["Max branches", "Unlimited"], ["Max warehouses", "Unlimited"], ["File storage", "200 GB"], ["API calls", "5,00,000 / month"]], mods: ["sales", "pos", "pur", "stk", "fin", "gst", "rep", "stu", "wf", "mb", "pkg", "api"] },
};
const ENTITLEMENTS = [["sales", "Sales", "Quotation to receipt"], ["pos", "POS billing", "Counter sales"], ["pur", "Purchase", "PO, GRN, bills"], ["stk", "Inventory", "Items & stock"], ["fin", "Finance", "Ledgers & statements"], ["gst", "GST & tax", "Returns & HSN"], ["rep", "Reports", "Standard reports"], ["stu", "ERP Studio", "Fields, forms, rules"], ["wf", "Workflows", "Approvals & escalation"], ["mb", "Multi-branch", "More than one branch"], ["pkg", "Industry packages", "Clothing, Electronics…"], ["api", "API & webhooks", "Integrations"]];

// Sample tenants – replace with GET /api/v1/platform/tenants
const TENANTS: Tenant[] = [
  { name: "ABC Retail Group", short: "ABC Retail", owner: "anil@abcretail.in", industry: "Clothing + Electronics + Grocery", since: "Apr 2026", plan: "Business", status: "Active", users: "8 / 15", renew: "31 Mar 2027", key: "UERP-B7K2-Q9XM-4T1A", companies: "3 companies" },
  { name: "Malabar Silks", short: "Malabar Silks", owner: "owner@malabarsilks.com", industry: "Clothing", since: "Jun 2026", plan: "Enterprise", status: "Active", users: "42 / ∞", renew: "14 Jun 2027", key: "UERP-E2LP-77RC-K0VZ", companies: "2 companies" },
  { name: "Smart Mobiles Thrissur", short: "Smart Mobiles", owner: "rahul@smartmobiles.in", industry: "Electronics", since: "Nov 2026", plan: "Starter", status: "Trial", users: "2 / 3", renew: "Trial ends 14 Dec", key: "UERP-T9WD-3NQ8-HH25", companies: "1 company" },
  { name: "Green Basket Mart", short: "Green Basket", owner: "accounts@greenbasket.co", industry: "Grocery", since: "Jan 2026", plan: "Business", status: "Past due", users: "11 / 15", renew: "Was due 20 Nov", key: "UERP-B4MM-8SDE-2PQ7", companies: "1 company" },
  { name: "Coastal Furnishings", short: "Coastal", owner: "info@coastalfurn.in", industry: "Furniture", since: "Feb 2025", plan: "Starter", status: "Suspended", users: "3 / 3", renew: "Suspended 02 Nov", key: "UERP-S1ZX-6YTB-90LK", companies: "1 company" },
];
const FILTERS = ["All", "Active", "Trial", "Past due", "Suspended"];

export function CompaniesScreen() {
  const [sel, setSel] = useState(0);
  const [filter, setFilter] = useState("All");
  const [registering, setRegistering] = useState(false);
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const t = TENANTS[sel];
  const plan = PLANS[t.plan];
  const list = TENANTS.map((x, i) => ({ x, i })).filter(({ x }) => filter === "All" || x.status === filter);

  return (
    <Main className="gap-[18px]">
      <PageHeader
        accent="plat"
        title="Companies & licences"
        description="Register a company, issue its licence and decide exactly what it can use."
        iconKey="building"
        crumbs={[{ label: "Platform" }, { label: "Companies" }]}
        actions={
          <>
            <Button href="/platform/billing">Subscriptions &amp; billing</Button>
            <Button variant="primary" className="border-plat-600 bg-plat-600 hover:bg-violet-700" onClick={() => setRegistering(true)}>+ Register company</Button>
          </>
        }
      />
      <KpiGrid min={170}>
        <Kpi label="Active companies" value="128" />
        <Kpi label="On trial" value={<span className="text-blue-800">14</span>} />
        <Kpi label="Past due" value={<span className="text-amber-700">5</span>} />
        <Kpi label="Suspended" value={<span className="text-red-700">2</span>} />
        <Kpi label="Total users" value="1,940" />
      </KpiGrid>

      <div className="flex flex-wrap items-start gap-[18px]">
        <Card as="section" className="min-w-0 flex-[1_1_360px] overflow-hidden">
          <div className="border-b border-slate-100 px-3.5 py-3">
            <Pills accent="plat" label="Filter companies" options={FILTERS.map((f) => ({ key: f, label: f }))} value={filter} onChange={setFilter} />
          </div>
          {list.map(({ x, i }) => (
            <button key={x.key} type="button" aria-pressed={i === sel} onClick={() => { setSel(i); setRegistering(false); }} className={cn("flex w-full items-center justify-between gap-2.5 border-t border-l-[3px] border-t-slate-100 px-4 py-3 text-left", i === sel ? "border-l-plat-600 bg-plat-50" : "border-l-transparent bg-white")}>
              <span className="flex min-w-0 flex-col gap-0.5"><span className="text-sm font-semibold">{x.name}</span><span className="text-xs text-muted">{x.plan} · {x.users.split(" ")[0]} users · {x.renew}</span></span>
              <StatusBadge status={x.status} />
            </button>
          ))}
        </Card>

        <div className="flex min-w-0 flex-[2_1_560px] flex-col gap-[18px]">
          {registering ? (
            <Card className="flex flex-col gap-3.5 border-2 border-plat-600 p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-[17px] font-bold">Register a new company</h2>
                <button type="button" aria-label="Close" onClick={() => setRegistering(false)} className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100"><X size={18} aria-hidden="true" /></button>
              </div>
              <div className="grid gap-3.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
                <Field label="Company / tenant name" required><Input placeholder="e.g. Kerala Fashions" /></Field>
                <Field label="Owner full name" required><Input placeholder="Owner name" /></Field>
                <Field label="Owner email" required><Input type="email" placeholder="owner@company.com" /></Field>
                <Field label="Mobile"><Input type="tel" placeholder="+91" /></Field>
                <Field label="GSTIN"><Input placeholder="Optional" /></Field>
                <Field label="Industry"><Select options={["Clothing", "Electronics", "Grocery", "Furniture", "Other"]} /></Field>
                <Field label="Plan" required><Select options={["Business – ₹48,000 / year", "Starter – ₹18,000 / year", "Enterprise – ₹1,20,000 / year"]} /></Field>
                <Field label="Billing cycle"><Select options={["Annual"]} /></Field>
                <Field label="Start date"><Input type="date" defaultValue="2026-12-01" /></Field>
                <Field label="Free trial"><Select options={["14 days", "30 days", "No trial"]} /></Field>
              </div>
              <div className="rounded-lg bg-plat-50 px-3.5 py-3 text-[13px] text-violet-950">On save: tenant, owner login, default company, financial year, first branch and licence key are created. The owner gets an invitation email.</div>
              <div className="flex justify-end gap-2.5"><Button onClick={() => setRegistering(false)}>Cancel</Button><Button variant="primary" className="border-plat-600 bg-plat-600 hover:bg-violet-700">Register &amp; issue licence</Button></div>
            </Card>
          ) : null}

          <Card className="flex flex-col gap-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h2 className="text-xl font-bold">{t.name}</h2><p className="mt-0.5 text-[13px] text-muted">Owner {t.owner} · {t.industry} · since {t.since}</p></div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" href="/platform/support">Support access (1 h)</Button>
                <Button size="sm">Extend</Button>
                <Button size="sm" variant="danger">Suspend</Button>
              </div>
            </div>
            <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))" }}>
              {[["Licence key", t.key], ["Plan", `${t.plan} · Annual`], ["Status", t.status], ["Valid till", t.renew], ["Users", t.users], ["Companies", t.companies]].map(([k, v]) => (
                <div key={k} className="flex flex-col gap-0.5 rounded-lg border border-slate-100 bg-slate-50 p-3"><span className="text-xs text-muted">{k}</span><span className="text-sm font-bold break-all">{v}</span></div>
              ))}
            </div>
          </Card>

          <Card className="flex flex-col gap-1.5 p-5">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2"><h2 className="text-base font-semibold">What this company can use</h2><span className="text-xs text-muted">From plan: {t.plan} · changes here override the plan for this company</span></div>
            <div className="grid gap-x-6" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))" }}>
              {ENTITLEMENTS.map(([k, label, d]) => {
                const id = `${t.key}.${k}`;
                const on = overrides[id] ?? plan.mods.includes(k);
                return (
                  <div key={k} className="flex min-h-[50px] items-center justify-between gap-2.5 border-t border-slate-100">
                    <span className="flex flex-col"><span className="text-sm font-semibold">{label}</span><span className="text-[11px] text-muted">{d}</span></span>
                    <Switch accent="plat" label={label} checked={on} onChange={(v) => setOverrides({ ...overrides, [id]: v })} />
                  </div>
                );
              })}
            </div>
            <div className="mt-2.5 grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
              {plan.limits.map(([k, v]) => <Field key={t.key + k} label={k}><Input defaultValue={v} className="font-semibold" /></Field>)}
            </div>
            <div className="mt-2 flex justify-end"><Button variant="primary" className="border-plat-600 bg-plat-600 hover:bg-violet-700">Save access for {t.short}</Button></div>
          </Card>
        </div>
      </div>
    </Main>
  );
}
