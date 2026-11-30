"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Main } from "@/components/shell/main";
import { PageHeader } from "@/components/shell/page-header";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Kpi, KpiGrid } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";

type Ledger = { code: string; name: string; type: string; balance: string; control?: boolean };
type Row = Ledger | { heading: string };
type Group = { key: string; name: string; color: string; rows: Row[] };

// Sample chart of accounts – replace with GET /api/v1/finance/accounts (balances from posted journals).
const GROUPS: Group[] = [
  { key: "A", name: "Assets", color: "#2563EB", rows: [
    { heading: "Current assets" },
    { code: "1100", name: "Cash in hand", type: "Cash", balance: "₹48,800 Dr" },
    { code: "1110", name: "Bank – HDFC CA", type: "Bank", balance: "₹6,12,000 Dr" },
    { code: "1120", name: "Bank – SBI CA", type: "Bank", balance: "₹2,82,000 Dr" },
    { code: "1200", name: "Accounts receivable", type: "Receivable", balance: "₹4,15,600 Dr", control: true },
    { code: "1300", name: "Inventory – Garments", type: "Stock", balance: "₹38,60,000 Dr", control: true },
    { code: "1400", name: "Input GST (CGST/SGST/IGST)", type: "Tax", balance: "₹42,300 Dr" },
    { heading: "Fixed assets" },
    { code: "1500", name: "Furniture & fixtures", type: "Fixed asset", balance: "₹3,40,000 Dr" },
  ] },
  { key: "L", name: "Liabilities", color: "#D97706", rows: [
    { code: "2100", name: "Accounts payable", type: "Payable", balance: "₹2,73,900 Cr", control: true },
    { code: "2200", name: "Output GST payable", type: "Tax", balance: "₹61,800 Cr" },
    { code: "2300", name: "Bank loan – HDFC", type: "Loan", balance: "₹10,00,000 Cr" },
  ] },
  { key: "E", name: "Equity", color: "#7C3AED", rows: [
    { code: "3100", name: "Owner’s capital", type: "Capital", balance: "₹30,00,000 Cr" },
    { code: "3200", name: "Retained earnings", type: "Reserve", balance: "₹4,42,500 Cr" },
  ] },
  { key: "I", name: "Income", color: "#16A34A", rows: [
    { code: "4100", name: "Sales – Garments", type: "Income", balance: "₹74,25,300 Cr" },
    { code: "4200", name: "Other income", type: "Income", balance: "₹18,400 Cr" },
  ] },
  { key: "X", name: "Expenses", color: "#DC2626", rows: [
    { code: "5100", name: "Cost of goods sold", type: "COGS", balance: "₹48,26,400 Dr" },
    { code: "5200", name: "Rent", type: "Expense", balance: "₹7,20,000 Dr" },
    { code: "5300", name: "Salaries & wages", type: "Expense", balance: "₹9,60,000 Dr" },
    { code: "5400", name: "Electricity", type: "Expense", balance: "₹1,14,800 Dr" },
  ] },
];
const PERIODS = [["Sep 2026", "Closed"], ["Oct 2026", "Closed"], ["Nov 2026", "Open"], ["Dec 2026", "Not started"]];

export function AccountsScreen() {
  const [open, setOpen] = useState<Record<string, boolean>>({ A: true, L: true, E: false, I: false, X: false });
  const setAll = (v: boolean) => setOpen(Object.fromEntries(GROUPS.map((g) => [g.key, v])));

  return (
    <Main className="gap-[18px]">
      <PageHeader
        title="Chart of accounts"
        description="All ledgers grouped by type. Balances are live from posted journals up to today."
        iconKey="tree"
        crumbs={[{ label: "Home", href: "/" }, { label: "Finance", href: "/finance" }, { label: "Chart of accounts" }]}
        actions={
          <>
            <Button href="/finance/ledgers">Trial balance</Button>
            <Button href="/finance/journals">+ Journal entry</Button>
            <Button variant="primary">+ New ledger</Button>
          </>
        }
      />
      <KpiGrid min={200}>
        <Kpi label="Cash & bank" value="₹9,42,800" note="3 ledgers" />
        <Kpi label="Receivables" value="₹4,15,600" note="Matches customer ledgers" noteClass="text-green-700" />
        <Kpi label="Payables" value="₹2,73,900" note="Matches supplier ledgers" noteClass="text-green-700" />
        <Kpi label="Current period" value="Nov 2026" note="Open for posting" noteClass="text-blue-800" />
      </KpiGrid>

      <div className="flex flex-wrap items-start gap-[18px]">
        <Card className="min-w-0 flex-[3_1_560px] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2.5 px-[18px] py-3.5">
            <h2 className="text-base font-semibold">Account tree</h2>
            <div className="flex gap-2"><Button size="sm" onClick={() => setAll(true)}>Expand all</Button><Button size="sm" onClick={() => setAll(false)}>Collapse all</Button></div>
          </div>
          <div className="flex border-t border-slate-100 bg-slate-50 px-[18px] py-2 text-xs font-semibold text-muted"><span className="flex-1">Account</span><span className="w-[110px]">Type</span><span className="w-[130px] text-right">Balance</span></div>
          {GROUPS.map((g) => (
            <Fragment key={g.key}>
              <button type="button" aria-expanded={open[g.key]} onClick={() => setOpen({ ...open, [g.key]: !open[g.key] })} className="flex min-h-11 w-full items-center gap-2 border-t border-slate-100 px-[18px] text-left text-sm font-bold">
                {open[g.key] ? <ChevronDown size={14} aria-hidden="true" /> : <ChevronRight size={14} aria-hidden="true" />}
                <span className="h-2.5 w-2.5 rounded-sm" style={{ background: g.color }} />
                <span className="flex-1">{g.name}</span>
                <span className="text-xs font-medium text-muted">{g.rows.filter((r) => "code" in r).length} ledgers</span>
              </button>
              {open[g.key]
                ? g.rows.map((r) =>
                    "heading" in r ? (
                      <div key={r.heading} className="flex min-h-10 items-center border-t border-slate-100 bg-slate-50/60 pr-[18px] pl-10 text-[13px] font-semibold">{r.heading}</div>
                    ) : (
                      <div key={r.code} className="flex min-h-10 items-center border-t border-slate-100 pr-[18px] pl-[52px] text-[13px]">
                        <span className="flex flex-1 items-center gap-2.5">
                          <span className="w-10 text-muted tabular-nums">{r.code}</span>
                          <Link href="/finance/ledgers" className="hover:text-brand-700 hover:underline">{r.name}</Link>
                          {r.control ? <Badge tone="purple">Control</Badge> : null}
                        </span>
                        <span className="w-[110px] text-xs text-muted">{r.type}</span>
                        <span className="w-[130px] text-right tabular-nums">{r.balance}</span>
                      </div>
                    ),
                  )
                : null}
            </Fragment>
          ))}
        </Card>

        <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-[18px]">
          <Card className="flex flex-col gap-3 p-5">
            <h2 className="text-base font-semibold">New ledger</h2>
            <Field label="Ledger name" required><Input defaultValue="Bank – Federal Bank CA" /></Field>
            <Field label="Under group" required><Select options={["Assets › Current assets › Bank accounts"]} /></Field>
            <Field label="Ledger type"><Select options={["Bank", "Cash", "Expense", "Income", "Tax"]} /></Field>
            <div className="flex gap-2.5">
              <Field label="Opening balance" className="flex-1"><Input defaultValue="₹0.00" /></Field>
              <Field label="Dr / Cr" className="w-[90px]"><Select options={["Dr", "Cr"]} /></Field>
            </div>
            <label className="flex min-h-10 items-center justify-between text-[13px] font-semibold">Allow manual journal entries<input type="checkbox" defaultChecked className="h-5 w-5 accent-brand-600" /></label>
            <label className="flex min-h-10 items-center justify-between text-[13px] font-semibold">Cost centre required<input type="checkbox" className="h-5 w-5 accent-brand-600" /></label>
            <Button variant="primary">Create ledger</Button>
            <p className="text-xs leading-relaxed text-muted">Customer and supplier ledgers are made automatically when you add a party. Control accounts accept postings only from sales, purchase and payments.</p>
          </Card>
          <Card className="flex flex-col gap-2.5 p-5">
            <h2 className="text-base font-semibold">Accounting periods</h2>
            {PERIODS.map(([m, s]) => (
              <div key={m} className="flex items-center justify-between border-t border-slate-100 py-1.5 text-[13px]"><span className="font-semibold">{m}</span><StatusBadge status={s} /></div>
            ))}
            <Button href="/finance/period-close">Run close checks for Nov 2026</Button>
          </Card>
        </aside>
      </div>
    </Main>
  );
}
