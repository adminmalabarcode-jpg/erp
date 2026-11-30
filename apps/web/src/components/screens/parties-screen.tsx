"use client";

import { useState } from "react";
import { Main } from "@/components/shell/main";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SearchBox } from "@/components/ui/form";
import { Tabs } from "@/components/ui/tabs";
import { Table, TD, TH } from "@/components/ui/table";
import { num, useApi } from "@/lib/api";
import { cn } from "@/lib/utils";

type Kind = "customers" | "suppliers";
type Party = { name: string; city: string; group: string; balance: string; tag: string; tagCls: string };
type Detail = {
  code: string; gst: string; phone: string; primary: string; secondary: string; tab2: string; tab3: string;
  stats: { l: string; v: string; cls?: string }[];
  limitLabel: string; limitText: string; limitPct: number; limitCls: string;
  aging: { l: string; v: string; cls: string }[];
  ledger: [string, string, string, string, string][];
};

// Sample data, shown until someone signs in (then GET /api/v1/parties and /parties/{id}/ledger)
const LIST: Record<Kind, Party[]> = {
  customers: [
    { name: "Fashion Hub Traders", city: "Kochi", group: "Wholesale", balance: "₹1,75,400", tag: "Near limit", tagCls: "text-amber-700" },
    { name: "Style Point", city: "Thrissur", group: "Wholesale", balance: "₹36,000", tag: "Overdue", tagCls: "text-red-700" },
    { name: "St. Mary’s School", city: "Aluva", group: "Institution", balance: "₹0", tag: "Order open", tagCls: "text-blue-800" },
    { name: "Trend Wear", city: "Kozhikode", group: "Wholesale", balance: "₹21,600", tag: "Current", tagCls: "text-green-700" },
    { name: "Kids Corner", city: "Kottayam", group: "Retail chain", balance: "₹4,200", tag: "Current", tagCls: "text-green-700" },
  ],
  suppliers: [
    { name: "Tirupur Knits", city: "Tirupur", group: "Garments", balance: "₹1,63,500", tag: "Due in 5 days", tagCls: "text-amber-700" },
    { name: "Surat Silk Mills", city: "Surat", group: "Fabric", balance: "₹62,400", tag: "Due", tagCls: "text-red-700" },
    { name: "Denim Hub", city: "Bengaluru", group: "Garments", balance: "₹0", tag: "Paid up", tagCls: "text-green-700" },
    { name: "Button & Trims Co", city: "Mumbai", group: "Accessories", balance: "₹8,900", tag: "Current", tagCls: "text-green-700" },
  ],
};
const DETAIL: Record<Kind, Detail> = {
  customers: {
    code: "CUS-0042", gst: "32ABCDE1234F1Z5", phone: "+91 98470 12345", primary: "New invoice", secondary: "Receive payment", tab2: "Invoices", tab3: "Receipts",
    stats: [{ l: "Outstanding", v: "₹1,75,400" }, { l: "Overdue", v: "₹38,000", cls: "text-red-700" }, { l: "Sales this year", v: "₹14,82,000" }, { l: "Avg. days to pay", v: "34 days" }],
    limitLabel: "Credit used · Net 30 · Wholesale 2026 price list", limitText: "₹1,75,400 of ₹2,00,000", limitPct: 88, limitCls: "bg-amber-600",
    aging: [{ l: "0–30 days", v: "₹1,37,400", cls: "bg-green-100" }, { l: "31–60 days", v: "₹38,000", cls: "bg-amber-100" }, { l: "61–90 days", v: "₹0", cls: "bg-orange-100" }, { l: "90+ days", v: "₹0", cls: "bg-red-100" }],
    ledger: [["01 Nov", "Opening balance", "", "", "₹1,52,600"], ["08 Nov", "INV-KCH-0128", "₹38,000", "", "₹1,90,600"], ["15 Nov", "RCPT-0294", "", "₹50,000", "₹1,40,600"], ["22 Nov", "INV-KCH-0137", "₹34,800", "", "₹1,75,400"], ["29 Nov", "INV-KCH-0144 (pending)", "—", "", "₹1,75,400"]],
  },
  suppliers: {
    code: "SUP-0011", gst: "33AAKCT4521M1ZQ", phone: "+91 94430 55120", primary: "Pay supplier", secondary: "New purchase order", tab2: "Purchase bills", tab3: "Payments",
    stats: [{ l: "We owe", v: "₹1,63,500" }, { l: "Due this week", v: "₹1,63,500", cls: "text-amber-700" }, { l: "Purchases this year", v: "₹21,40,000" }, { l: "Open POs", v: "1 · ₹1,25,000" }],
    limitLabel: "Payment terms · Net 45", limitText: "Next due 04 Dec", limitPct: 60, limitCls: "bg-brand-600",
    aging: [{ l: "0–30 days", v: "₹1,63,500", cls: "bg-green-100" }, { l: "31–60 days", v: "₹0", cls: "bg-amber-100" }, { l: "61–90 days", v: "₹0", cls: "bg-orange-100" }, { l: "90+ days", v: "₹0", cls: "bg-red-100" }],
    ledger: [["01 Nov", "Opening balance", "", "", "₹0"], ["04 Nov", "PB-0229", "", "₹1,63,500", "₹1,63,500"], ["20 Nov", "PAY-0112", "₹50,000", "", "₹1,13,500"], ["24 Nov", "DBN-0014", "₹7,800", "", "₹1,05,700"], ["28 Nov", "PB-0232", "", "₹57,800", "₹1,63,500"]],
  },
};

type ApiParty = { id: string; code: string; name: string; kind: string; gstin: string | null; phone: string | null; credit_limit: string | null; payment_terms_days: number; balance: string };
type ApiStatement = { balance: string; lines: { date: string; number: string; narration: string; debit: string; credit: string; balance: string }[] };

const rupees = (v: string | number) => "₹" + num(v).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const shortDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });

/** Turn live parties into the shapes the screen already draws. */
function liveList(parties: ApiParty[], kind: Kind): Party[] {
  return parties.map((p) => {
    const bal = num(p.balance);
    const limit = num(p.credit_limit);
    const [tag, tagCls] =
      kind === "customers" && limit && bal > limit ? ["Over limit", "text-red-700"]
      : kind === "customers" && limit && bal > limit * 0.8 ? ["Near limit", "text-amber-700"]
      : bal === 0 ? [kind === "customers" ? "Nothing due" : "Paid up", "text-green-700"]
      : ["Current", "text-green-700"];
    return { name: p.name, city: p.code, group: p.gstin ? `GSTIN ${p.gstin}` : "No GSTIN", balance: rupees(bal), tag, tagCls };
  });
}

function liveDetail(p: ApiParty, kind: Kind, st: ApiStatement | null): Detail {
  const base = DETAIL[kind];
  const bal = num(st?.balance ?? p.balance);
  const limit = num(p.credit_limit);
  const pct = limit ? Math.min(100, Math.round((bal / limit) * 100)) : 0;
  return {
    ...base,
    code: p.code, gst: p.gstin ?? "not given", phone: p.phone ?? "no phone",
    stats: [
      { l: kind === "customers" ? "Outstanding" : "We owe", v: rupees(bal) },
      { l: "Credit limit", v: limit ? rupees(limit) : "Not set" },
      { l: "Payment terms", v: p.payment_terms_days ? `Net ${p.payment_terms_days}` : "Immediate" },
      { l: "Entries", v: String(st?.lines.length ?? "…") },
    ],
    limitLabel: kind === "customers" ? "Credit used" : `Payment terms · Net ${p.payment_terms_days}`,
    limitText: limit ? `${rupees(bal)} of ${rupees(limit)}` : "No limit set",
    limitPct: pct, limitCls: pct > 100 ? "bg-red-600" : pct > 80 ? "bg-amber-600" : "bg-brand-600",
    aging: [],
    ledger: (st?.lines ?? []).map((l) => [shortDate(l.date), l.number, num(l.debit) ? rupees(l.debit) : "", num(l.credit) ? rupees(l.credit) : "", rupees(l.balance)]),
  };
}

export function PartiesScreen({ initial }: { initial: Kind }) {
  const [kind, setKind] = useState<Kind>(initial);
  const [sel, setSel] = useState(0);
  const [tab, setTab] = useState("ledger");
  const live = useApi<ApiParty[]>(`/parties?kind=${kind === "customers" ? "customer" : "supplier"}`);
  const liveParty = live.data?.[Math.min(sel, live.data.length - 1)];
  const statement = useApi<ApiStatement>(liveParty ? `/parties/${liveParty.id}/ledger` : null);
  const list = live.data ? liveList(live.data, kind) : LIST[kind];
  const party = list[Math.min(sel, list.length - 1)] ?? { name: "No parties yet", city: "", group: "", balance: "", tag: "", tagCls: "" };
  const d = live.data ? (liveParty ? liveDetail(liveParty, kind, statement.data) : { ...DETAIL[kind], code: "—", gst: "—", phone: "—", stats: [], aging: [], ledger: [], limitText: "", limitPct: 0 }) : DETAIL[kind];
  const title = kind === "customers" ? "Customers" : "Suppliers";
  const initials = party.name.split(" ").map((w) => w[0]).slice(0, 2).join("");

  return (
    <Main className="gap-[18px]">
      <PageHeader
        title={title}
        description="One party can be both a customer and a supplier – their ledgers stay separate."
        iconKey="users"
        crumbs={[{ label: "Home", href: "/" }, { label: "Customers & suppliers", href: "/parties" }, { label: title }]}
        actions={
          <>
            <div role="group" aria-label="Party type" className="flex rounded-lg bg-slate-200 p-1">
              {(["customers", "suppliers"] as const).map((k) => (
                <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setSel(0); }} className={cn("min-h-9 rounded-md px-4 text-[13px] font-semibold capitalize", kind === k && "bg-white shadow-sm")}>
                  {k}
                </button>
              ))}
            </div>
            <Button href="/parties/import">Import</Button>
            <Button variant="primary">+ New {kind === "customers" ? "customer" : "supplier"}</Button>
          </>
        }
      />

      <div className="flex flex-wrap items-start gap-[18px]">
        <Card as="section" className="min-w-0 flex-[1_1_300px] overflow-hidden">
          <div className="p-3"><SearchBox placeholder="Search name, phone, GSTIN" className="border border-slate-300 bg-white" /></div>
          {live.error ? <p role="alert" className="mx-3 mb-3 rounded-lg bg-red-50 px-3 py-2.5 text-[13px] text-red-800">{live.error.message}</p> : null}
          {list.length === 0 ? <p className="px-4 py-6 text-center text-[13px] text-muted">No {kind} yet.</p> : null}
          {list.map((p, i) => (
            <button key={`${p.name}-${i}`} type="button" aria-pressed={i === sel} onClick={() => setSel(i)} className={cn("flex w-full items-center justify-between gap-2.5 border-t border-l-[3px] border-t-slate-100 px-4 py-3 text-left", i === sel ? "border-l-brand-600 bg-brand-50" : "border-l-transparent bg-white")}>
              <span className="flex flex-col gap-0.5"><span className="text-sm font-semibold">{p.name}</span><span className="text-xs text-muted">{p.city} · {p.group}</span></span>
              <span className="flex flex-col items-end gap-0.5"><span className="text-[13px] font-bold">{p.balance}</span><span className={cn("text-[11px] font-semibold", p.tagCls)}>{p.tag}</span></span>
            </button>
          ))}
        </Card>

        <div className="flex min-w-0 flex-[2.4_1_560px] flex-col gap-[18px]">
          <Card className="flex flex-col gap-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-[52px] w-[52px] items-center justify-center rounded-xl bg-brand-100 text-lg font-bold text-navy-800">{initials}</div>
                <div><h2 className="text-xl font-bold">{party.name}</h2><p className="mt-0.5 text-[13px] text-muted">{d.code} · GSTIN {d.gst} · {d.phone}</p></div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" href="/parties/statements">Send statement</Button>
                <Button size="sm" href={kind === "customers" ? "/sales/receipts" : "/purchase/orders"}>{d.secondary}</Button>
                <Button size="sm" variant="primary" href={kind === "customers" ? "/sales/invoices/new" : "/purchase/payments"}>{d.primary}</Button>
              </div>
            </div>
            <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))" }}>
              {d.stats.map((s) => (
                <div key={s.l} className="flex flex-col gap-1 rounded-lg border border-slate-100 bg-slate-50 p-3"><span className="text-xs text-muted">{s.l}</span><span className={cn("text-[17px] font-bold", s.cls)}>{s.v}</span></div>
              ))}
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs text-muted"><span>{d.limitLabel}</span><span>{d.limitText}</span></div>
              <div className="h-2 rounded-full bg-slate-100"><div className={cn("h-2 rounded-full", d.limitCls)} style={{ width: `${d.limitPct}%` }} /></div>
            </div>
            {d.aging.length ? <div className="flex flex-col gap-2">
              <span className="text-[13px] font-semibold">Ageing of outstanding</span>
              <div className="grid grid-cols-4 gap-2">
                {d.aging.map((a) => <div key={a.l} className={cn("flex flex-col gap-0.5 rounded-lg p-2.5", a.cls)}><span className="text-[11px] font-semibold text-slate-700">{a.l}</span><span className="text-sm font-bold">{a.v}</span></div>)}
              </div>
            </div> : null}
          </Card>

          <Card className="overflow-hidden">
            <div className="px-3"><Tabs label="Party records" value={tab} onChange={setTab} tabs={[{ key: "ledger", label: "Ledger statement" }, { key: "docs", label: d.tab2 }, { key: "pay", label: d.tab3 }, { key: "contacts", label: "Contacts & addresses" }, { key: "notes", label: "Notes & files" }]} /></div>
            <Table minWidth={600}>
              <thead><tr><TH>Date</TH><TH>Document</TH><TH right>Debit</TH><TH right>Credit</TH><TH right>Balance</TH></tr></thead>
              <tbody>
                {d.ledger.map(([date, doc, dr, cr, bal], i) => (
                  <tr key={`${date}${doc}${i}`}><TD className="text-muted">{date}</TD><TD className="font-semibold text-brand-700">{doc}</TD><TD right>{dr}</TD><TD right>{cr}</TD><TD right className="font-semibold">{bal}</TD></tr>
                ))}
              </tbody>
            </Table>
            {d.ledger.length === 0 ? <p className="px-4 py-6 text-center text-[13px] text-muted">No entries yet.</p> : null}
          </Card>
        </div>
      </div>
    </Main>
  );
}
