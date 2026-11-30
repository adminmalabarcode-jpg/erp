"use client";

import { num, useApi, type ApiBalance, type ApiItem, type ApiPage } from "./api";

/**
 * List screens that already read from the API. Each entry maps API records to the screen's columns
 * (the last value is the status). Screens not listed here keep their sample rows.
 */
const inr = (n: number) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
const STATUS: Record<string, string> = { draft: "Draft", pending_approval: "Pending", approved: "Approved", posted: "Posted", cancelled: "Cancelled", reversed: "Reversed", active: "Active" };
const status = (s: string) => STATUS[s] ?? s;
const day = (iso: string | null) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : "—");
const qty = (v: string | number) => `${num(v).toLocaleString("en-IN")} pcs`;

type Invoice = { number: string | null; status: string; customer: string; invoice_date: string; due_date: string | null; grand_total: string; payment_mode: string };
type Receipt = { number: string; customer: string | null; date: string; mode: string; amount: string; status: string };
type Grn = { number: string | null; supplier: string | null; supplier_ref: string | null; receipt_date: string; received_qty: string; rejected_qty: string; status: string };
type Journal = { number: string; entry_date: string; narration: string; debit: string; credit: string; status: string };

const SOURCES: Record<string, { paths: string[]; rows: (data: unknown[]) => string[][] }> = {
  "inventory/items": {
    paths: ["/items?limit=200", "/inventory/balances"],
    rows: ([items, balances]) => {
      const stock = new Map<string, number>();
      (balances as ApiBalance[]).forEach((b) => stock.set(b.item, (stock.get(b.item) ?? 0) + num(b.on_hand)));
      return (items as ApiPage<ApiItem>).items.map((i) => [
        i.name, i.code, i.category ?? "—", String(i.variants.length), String(stock.get(i.name) ?? 0), inr(num(i.mrp)), i.status === "active" ? "Active" : "Draft",
      ]);
    },
  },
  "sales/invoices": {
    paths: ["/sales/invoices?limit=200"],
    rows: ([page]) =>
      (page as ApiPage<Invoice>).items.map((i) => [
        i.number ?? "(not numbered yet)", i.customer, day(i.invoice_date), day(i.due_date ?? i.invoice_date), inr(num(i.grand_total)),
        i.payment_mode === "credit" ? "On account" : inr(0), status(i.status),
      ]),
  },
  "sales/receipts": {
    paths: ["/sales/receipts?limit=200"],
    rows: ([list]) => (list as Receipt[]).map((r) => [r.number, r.customer ?? "—", day(r.date), r.mode, inr(num(r.amount)), inr(num(r.amount)), r.status === "reversed" ? "Reversed" : "Allocated"]),
  },
  "purchase/grn": {
    paths: ["/purchase/grns"],
    rows: ([list]) => (list as Grn[]).map((g) => [g.number ?? "(draft)", g.supplier ?? "—", g.supplier_ref ?? "—", day(g.receipt_date), qty(g.received_qty), qty(g.rejected_qty), status(g.status)]),
  },
  "finance/journals": {
    paths: ["/finance/journals?limit=200"],
    rows: ([page]) => (page as ApiPage<Journal>).items.map((j) => [j.number, day(j.entry_date), j.narration, inr(num(j.debit)), inr(num(j.credit)), status(j.status)]),
  },
};

/** Live rows for a list screen, or null to keep showing its sample rows. */
export function useLiveRows(module: string, slug: string): { rows: string[][] | null; error: string | null } {
  const source = SOURCES[`${module}/${slug}`];
  const a = useApi<unknown>(source?.paths[0] ?? null);
  const b = useApi<unknown>(source?.paths[1] ?? null);
  const error = a.error?.message ?? b.error?.message ?? null;
  if (!source || a.data === null || (source.paths.length > 1 && b.data === null)) return { rows: null, error };
  return { rows: source.rows([a.data, b.data]), error };
}
