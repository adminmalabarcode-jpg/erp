"use client";

import { Fragment, useState } from "react";
import { Main, SampleNote } from "@/components/shell/main";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/form";
import { Table, TD, TH } from "@/components/ui/table";
import { cn, isNumericCell } from "@/lib/utils";

type Preview = { title: string; sub: string; cols: string[]; rows: string[][]; total: string[] };
type Category = { key: string; name: string; reports: string[]; preview: Preview };

// Report catalogue with a sample preview of the first report in each category.
// Replace previews with POST /api/v1/reports/run.
const CATS: Category[] = [
  { key: "all", name: "All transactions", reports: ["Day book (every transaction)", "Document register", "Voucher list", "Cancelled & reversed documents"],
    preview: { title: "Day book · every transaction", sub: "Sales, purchase, stock and finance documents in posting order · 30 Nov 2026", cols: ["Time", "Document", "Module", "Party / detail", "Amount"],
      rows: [["09:14", "INV-KCH-0145", "Sales", "Walk-in customer", "₹3,480"], ["10:42", "INV-KCH-0144", "Sales", "Fashion Hub Traders", "₹48,200"], ["11:05", "GRN-0062", "Purchase", "Tirupur Knits · 351 pcs", "₹1,08,750"], ["12:30", "TRF-0033", "Inventory", "Main → Kochi Store · 60 pcs", "—"], ["15:20", "PAY-0118", "Finance", "Denim Hub", "₹48,000"]],
      total: ["", "5 documents", "", "", "₹2,08,430"] } },
  { key: "sales", name: "Sales", reports: ["Sales register", "Sales by item", "Sales by customer", "Sales by size & colour", "Sales by branch", "Salesperson performance", "Quotation & order status", "Sales returns register"],
    preview: { title: "Sales register", sub: "Invoices and POS bills · Nov 2026", cols: ["Date", "Invoice", "Customer", "Taxable", "GST", "Total"],
      rows: [["29 Nov", "INV-KCH-0144", "Fashion Hub Traders", "₹45,905", "₹2,295", "₹48,200"], ["29 Nov", "INV-KCH-0145", "Walk-in customer", "₹3,314", "₹166", "₹3,480"], ["22 Nov", "INV-KCH-0137", "Trend Wear", "₹20,571", "₹1,029", "₹21,600"], ["14 Oct", "INV-KCH-0139", "Style Point", "₹34,286", "₹1,714", "₹36,000"]],
      total: ["", "4 invoices", "", "₹1,04,076", "₹5,204", "₹1,09,280"] } },
  { key: "pur", name: "Purchase", reports: ["Purchase register", "PO pending receipt", "GRN register", "Bills due", "Purchase returns register", "Supplier performance"],
    preview: { title: "PO pending receipt", sub: "Ordered but not yet received in full", cols: ["PO", "Supplier", "Ordered", "Received", "Pending"],
      rows: [["PO-0087", "Tirupur Knits", "440 pcs", "431 pcs", "9 pcs"], ["PO-0086", "Surat Silk Mills", "300 mtr", "0", "300 mtr"], ["PO-0084", "Denim Hub", "160 pcs", "0", "160 pcs"]],
      total: ["3 POs", "", "", "", ""] } },
  { key: "stk", name: "Inventory", reports: ["Stock summary", "Item movement (stock ledger)", "Size-wise stock", "Fast & slow moving", "Stock ageing", "Reorder report", "Transfer register", "Stock valuation"],
    preview: { title: "Stock summary", sub: "All warehouses · as on today", cols: ["Item", "Opening", "In", "Out", "Closing"],
      rows: [["Cotton Shirt", "380", "120", "88", "412"], ["Slim Jeans", "300", "0", "32", "268"], ["Printed Kurti", "310", "80", "34", "356"], ["Polo T-shirt", "0", "351", "0", "351"]],
      total: ["4 items", "990", "551", "154", "1,387"] } },
  { key: "fin", name: "Finance", reports: ["Trial balance", "Profit & loss", "Balance sheet", "Cash flow", "General ledger", "Cash book", "Bank book", "Bank reconciliation"],
    preview: { title: "Profit & loss", sub: "1 Apr – 30 Nov 2026 · accrual basis", cols: ["Line", "Amount"],
      rows: [["Sales – Garments", "₹74,25,300"], ["Cost of goods sold", "(₹48,26,400)"], ["Gross profit", "₹25,98,900"], ["Other income", "₹18,400"], ["Rent, salaries & electricity", "(₹17,94,800)"]],
      total: ["Net profit", "₹8,22,500"] } },
  { key: "gst", name: "Tax (GST)", reports: ["GSTR-1 summary", "GSTR-3B summary", "HSN summary", "Tax liability", "Input tax credit"],
    preview: { title: "GSTR-3B summary", sub: "Nov 2026 · Kerala", cols: ["Section", "Taxable", "CGST", "SGST", "IGST"],
      rows: [["Outward supplies", "₹12,36,000", "₹30,900", "₹30,900", "₹0"], ["Inward (ITC)", "₹8,46,000", "₹21,150", "₹21,150", "₹0"]],
      total: ["Net payable", "", "₹9,750", "₹9,750", "₹0"] } },
  { key: "par", name: "Customers & suppliers", reports: ["Receivables ageing", "Payables ageing", "Customer statement", "Supplier statement", "Credit limit report"],
    preview: { title: "Receivables ageing", sub: "As on 30 Nov 2026", cols: ["Customer", "0–30", "31–60", "61–90", "90+"],
      rows: [["Fashion Hub Traders", "₹1,37,400", "₹38,000", "₹0", "₹0"], ["Style Point", "₹0", "₹36,000", "₹0", "₹0"], ["Trend Wear", "₹21,600", "₹0", "₹0", "₹0"]],
      total: ["Total", "₹1,59,000", "₹74,000", "₹0", "₹0"] } },
  { key: "aud", name: "Audit & users", reports: ["Audit trail", "Approval log", "Login history", "Permission changes"],
    preview: { title: "Audit trail", sub: "Who changed what · today", cols: ["Time", "User", "Action", "Record"],
      rows: [["10:42", "Meera", "Submitted", "INV-KCH-0144"], ["10:43", "System", "Credit check failed", "INV-KCH-0144"], ["11:20", "Anil Raj", "Approved", "PO-0087"], ["16:05", "Admin", "Published form v4", "Product form"]],
      total: ["4 events", "", "", ""] } },
];

const isDoc = (v: string) => /^[A-Z]{2,4}-/.test(v);

export function ReportsScreen() {
  const [cat, setCat] = useState("all");
  const [report, setReport] = useState(0);
  const current = CATS.find((c) => c.key === cat) ?? CATS[0];
  const p = current.preview;
  const right = p.cols.map((_, i) => i > 0 && isNumericCell(p.rows[0][i] ?? ""));

  return (
    <Main className="gap-[18px]">
      <PageHeader
        title="Reports"
        description="54 standard reports across every module. Every figure opens down to the document behind it."
        iconKey="bars"
        crumbs={[{ label: "Home", href: "/" }, { label: "Reports" }]}
        actions={<><Button>Scheduled reports</Button><Button href="/studio/report-builder" variant="primary">+ Custom report</Button></>}
      />
      <div className="flex flex-wrap items-start gap-[18px]">
        <Card as="aside" className="min-w-0 flex-[1_1_280px] overflow-hidden">
          {CATS.map((c) => {
            const on = c.key === cat;
            return (
              <Fragment key={c.key}>
                <button type="button" aria-expanded={on} onClick={() => { setCat(c.key); setReport(0); }} className={cn("flex min-h-[46px] w-full items-center justify-between border-t border-l-[3px] border-t-slate-100 px-4 text-left text-sm font-semibold", on ? "border-l-brand-600 bg-brand-50" : "border-l-transparent bg-white")}>
                  <span>{c.name}</span><span className="text-xs text-muted">{c.reports.length}</span>
                </button>
                {on ? (
                  <div className="flex flex-col bg-slate-50 py-1 pb-2.5">
                    {c.reports.map((r, i) => (
                      <button key={r} type="button" aria-pressed={i === report} onClick={() => setReport(i)} className={cn("flex min-h-[38px] items-center pr-4 pl-[30px] text-left text-[13px]", i === report ? "bg-brand-100 font-semibold text-navy-800" : "text-slate-700")}>
                        {r}
                      </button>
                    ))}
                  </div>
                ) : null}
              </Fragment>
            );
          })}
        </Card>

        <Card className="min-w-0 flex-[3_1_560px] overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-[18px] py-4">
            <div>
              <div className="text-xs font-semibold tracking-wide text-muted uppercase">{current.name}</div>
              <h2 className="mt-1 text-lg font-bold">{report === 0 ? p.title : current.reports[report]}</h2>
              <p className="mt-0.5 text-[13px] text-muted">{report === 0 ? p.sub : "Choose filters and run the report."}</p>
            </div>
            <div className="flex flex-wrap gap-2">{["Save view", "Excel", "PDF", "Email / schedule"].map((b) => <Button key={b} size="sm">{b}</Button>)}</div>
          </div>
          <div className="flex flex-wrap gap-2.5 border-b border-slate-100 bg-slate-50 px-[18px] py-3">
            <Select aria-label="Period" className="w-auto" options={["This month · Nov 2026", "Today", "This quarter", "Custom range"]} />
            <Select aria-label="Branch" className="w-auto" options={["All branches", "Kochi Branch"]} />
            <Select aria-label="Group by" className="w-auto" options={["Group by: none", "Day", "Party", "Item", "Branch"]} />
            <Button size="sm" variant="ghost" className="border-dashed border-slate-400">+ Filter</Button>
            <Button size="sm">Columns</Button>
          </div>
          {report === 0 ? (
            <Table>
              <thead><tr>{p.cols.map((c, i) => <TH key={c} right={right[i]}>{c}</TH>)}</tr></thead>
              <tbody>
                {p.rows.map((r) => (
                  <tr key={r.join()}>{r.map((v, i) => <TD key={i} right={i > 0 && isNumericCell(v)} className={isDoc(v) ? "font-semibold text-brand-700" : undefined}>{v}</TD>)}</tr>
                ))}
                <tr className="bg-slate-50 font-bold">{p.total.map((v, i) => <TD key={i} right={i > 0 && isNumericCell(v)} className="border-t-2 border-slate-300">{v}</TD>)}</tr>
              </tbody>
            </Table>
          ) : (
            <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
              <p className="text-sm text-muted">Set the period and filters above, then run the report.</p>
              <Button variant="primary">Run report</Button>
            </div>
          )}
          <div className="border-t border-slate-100 px-[18px] py-3"><SampleNote>Tap any document number to open it. Sample data shown.</SampleNote></div>
        </Card>
      </div>
    </Main>
  );
}
