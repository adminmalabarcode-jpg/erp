"use client";

import Link from "next/link";
import { useState } from "react";
import { Main } from "@/components/shell/main";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Select } from "@/components/ui/form";
import { Tabs } from "@/components/ui/tabs";
import { Table, TD, TH } from "@/components/ui/table";
import { cn } from "@/lib/utils";

type View = "ledger" | "tb" | "jv";

// Sample ledger – replace with GET /api/v1/finance/accounts/{id}/ledger?from&to
const ROWS = [
  ["02 Nov", "Receipt", "RCPT-0290", "Style Point", "₹60,000", "", "₹6,00,000 Dr", "Matched", "/sales/receipts"],
  ["05 Nov", "Payment", "PAY-0110", "Rent – Kochi showroom", "", "₹60,000", "₹5,40,000 Dr", "Matched", "/purchase/payments"],
  ["15 Nov", "Receipt", "RCPT-0294", "Fashion Hub Traders", "₹50,000", "", "₹5,90,000 Dr", "Matched", "/sales/receipts"],
  ["20 Nov", "Payment", "PAY-0112", "Tirupur Knits", "", "₹50,000", "₹5,40,000 Dr", "Not in statement", "/purchase/payments"],
  ["25 Nov", "Contra", "CNT-021", "Cash deposited from counter", "₹1,20,000", "", "₹6,60,000 Dr", "Not in statement", "/finance/receipts-payments"],
  ["28 Nov", "Payment", "PAY-0118", "Denim Hub", "", "₹48,000", "₹6,12,000 Dr", "Not in statement", "/purchase/payments"],
];
const TB = [["Assets", "₹56,00,700", ""], ["Liabilities", "", "₹13,35,700"], ["Equity", "", "₹34,42,500"], ["Income", "", "₹74,43,700"], ["Expenses", "₹66,21,200", ""]];
const CHECKS = [
  { ok: true, t: "Debits equal credits", d: "₹1,22,21,900 on both sides" },
  { ok: true, t: "Receivables match customers", d: "Control ₹4,15,600 = sum of customer ledgers" },
  { ok: true, t: "Payables match suppliers", d: "Control ₹2,73,900 = sum of supplier ledgers" },
  { ok: true, t: "Stock matches inventory account", d: "Stock valuation ₹38,60,000 = ledger 1300" },
  { ok: false, t: "HDFC bank not fully reconciled", d: "3 entries not yet in bank statement – reconcile before closing Nov", href: "/finance/bank-reconciliation" },
];

export function LedgerScreen() {
  const [view, setView] = useState<View>("ledger");
  return (
    <Main className="gap-[18px]">
      <PageHeader
        title="Ledgers & checks"
        description="Open any ledger, see every voucher behind a balance and confirm the books agree."
        iconKey="book"
        crumbs={[{ label: "Home", href: "/" }, { label: "Finance", href: "/finance" }, { label: "Ledgers" }]}
        actions={<><Button>Export PDF / Excel</Button><Button href="/finance/journals" variant="primary">+ Journal entry</Button></>}
      />
      <Tabs label="Finance views" value={view} onChange={setView} tabs={[{ key: "ledger", label: "Ledger view" }, { key: "tb", label: "Trial balance & checks" }, { key: "jv", label: "Journal entry" }]} />

      {view === "ledger" ? (
        <>
          <div className="flex flex-wrap items-center gap-2.5">
            <Select aria-label="Ledger" className="flex-[1_1_260px] font-semibold" options={["1110 · Bank – HDFC CA", "1200 · Accounts receivable", "4100 · Sales – Garments"]} />
            <Select aria-label="Period" className="w-auto" options={["01 Nov – 30 Nov 2026"]} />
            <Select aria-label="Voucher type" className="w-auto" options={["All voucher types"]} />
          </div>
          <Card className="overflow-hidden">
            <div className="flex flex-wrap gap-3 border-b border-slate-100 px-[18px] py-4">
              {[["Opening", "₹5,40,000 Dr"], ["Total debit", "₹2,30,000"], ["Total credit", "₹1,58,000"], ["Closing", "₹6,12,000 Dr"]].map(([l, v]) => (
                <div key={l} className="flex flex-[1_1_140px] flex-col gap-0.5"><span className="text-xs text-muted">{l}</span><span className="text-[17px] font-bold">{v}</span></div>
              ))}
            </div>
            <Table minWidth={760}>
              <thead><tr><TH>Date</TH><TH>Voucher</TH><TH>Source document</TH><TH>Particulars</TH><TH right>Debit</TH><TH right>Credit</TH><TH right>Balance</TH><TH>Bank</TH></tr></thead>
              <tbody>
                <tr className="bg-slate-50"><TD className="text-muted">01 Nov</TD><TD colSpan={5} className="font-semibold">Opening balance</TD><TD right className="font-bold">₹5,40,000 Dr</TD><TD /></tr>
                {ROWS.map(([d, v, src, p, dr, cr, bal, rec, href]) => (
                  <tr key={src}>
                    <TD className="text-muted">{d}</TD><TD>{v}</TD>
                    <TD><Link href={href} className="font-semibold text-brand-700">{src}</Link></TD>
                    <TD>{p}</TD><TD right>{dr}</TD><TD right>{cr}</TD><TD right className="font-semibold">{bal}</TD>
                    <TD><span className={cn("text-xs font-semibold", rec === "Matched" ? "text-green-700" : "text-amber-700")}>{rec}</span></TD>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold"><TD colSpan={4} className="border-t-2 border-slate-300">Closing balance · 30 Nov</TD><TD right className="border-t-2 border-slate-300">₹2,30,000</TD><TD right className="border-t-2 border-slate-300">₹1,58,000</TD><TD right className="border-t-2 border-slate-300">₹6,12,000 Dr</TD><TD className="border-t-2 border-slate-300" /></tr>
              </tbody>
            </Table>
          </Card>
        </>
      ) : null}

      {view === "tb" ? (
        <div className="flex flex-wrap items-start gap-[18px]">
          <Card className="min-w-0 flex-[3_1_520px] overflow-hidden">
            <CardHeader title="Trial balance · as on 30 Nov 2026" right={<span className="text-xs text-muted">Accrual basis · INR</span>} />
            <Table minWidth={480}>
              <thead><tr><TH>Group</TH><TH right>Debit</TH><TH right>Credit</TH></tr></thead>
              <tbody>
                {TB.map(([g, dr, cr]) => <tr key={g}><TD className="font-semibold"><Link href="/finance/accounts">{g}</Link></TD><TD right>{dr}</TD><TD right>{cr}</TD></tr>)}
                <tr className="bg-slate-50 font-bold"><TD className="border-t-2 border-ink">Total</TD><TD right className="border-t-2 border-ink">₹1,22,21,900</TD><TD right className="border-t-2 border-ink">₹1,22,21,900</TD></tr>
              </tbody>
            </Table>
          </Card>
          <Card as="aside" className="flex min-w-0 flex-[2_1_320px] flex-col gap-3 p-5">
            <h2 className="text-base font-semibold">Book checks</h2>
            {CHECKS.map((c) => (
              <div key={c.t} className={cn("flex items-start gap-2.5 rounded-lg px-3 py-2.5", c.ok ? "bg-green-50" : "bg-amber-50")}>
                <span className={cn("flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full text-xs font-bold text-white", c.ok ? "bg-green-600" : "bg-amber-600")}>{c.ok ? "✓" : "!"}</span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[13px] font-semibold">{c.t}</span>
                  <span className="text-xs text-slate-700">{c.d}</span>
                  {c.href ? <Link href={c.href} className="text-xs font-semibold text-brand-700">Reconcile now</Link> : null}
                </div>
              </div>
            ))}
          </Card>
        </div>
      ) : null}

      {view === "jv" ? (
        <Card className="flex flex-col gap-3.5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <h2 className="flex items-center gap-2 text-base font-semibold">Journal entry JV-0058 <Badge>Draft</Badge></h2>
            <span className="text-[13px] text-muted">Date 30 Nov 2026 · Period Nov 2026 (open)</span>
          </div>
          <Table minWidth={620}>
            <thead><tr><TH>Account</TH><TH>Cost centre</TH><TH right>Debit</TH><TH right>Credit</TH></tr></thead>
            <tbody>
              <tr><TD className="font-semibold">5400 · Electricity</TD><TD>Kochi Branch</TD><TD right>₹9,800</TD><TD right>—</TD></tr>
              <tr><TD className="font-semibold">1110 · Bank – HDFC CA</TD><TD>—</TD><TD right>—</TD><TD right>₹9,800</TD></tr>
              <tr className="bg-slate-50 font-bold"><TD colSpan={2} className="border-t-2 border-slate-300">Total</TD><TD right className="border-t-2 border-slate-300">₹9,800</TD><TD right className="border-t-2 border-slate-300">₹9,800</TD></tr>
            </tbody>
          </Table>
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <span className="rounded-lg bg-green-100 px-3 py-2 text-[13px] font-semibold text-green-900">Balanced · debit equals credit</span>
            <div className="flex gap-2.5"><Button>Save draft</Button><Button variant="primary">Submit for approval</Button></div>
          </div>
          <p className="text-xs text-muted">A posted journal can’t be edited. To correct it, post a reversal that links back to this entry.</p>
        </Card>
      ) : null}
    </Main>
  );
}
