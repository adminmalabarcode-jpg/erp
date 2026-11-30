"use client";

import { useMemo, useState } from "react";
import { Main, SampleNote } from "@/components/shell/main";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SearchBox, Select } from "@/components/ui/form";
import { Tabs } from "@/components/ui/tabs";
import { Table, TD, TH } from "@/components/ui/table";
import { num, useApi, type ApiBalance } from "@/lib/api";
import { cn, inr } from "@/lib/utils";

type Grid = [colour: string, swatch: string, qty: number[]][];
type StockItem = { name: string; code: string; on: number; res: number; tr: number; val: string; sizes: string[]; grid: Grid };

// Sample stock projection, shown until someone signs in (then GET /api/v1/inventory/balances)
const DATA: StockItem[] = [
  { name: "Cotton Shirt", code: "SHR-001 · Men", on: 412, res: 48, tr: 24, val: "₹2,47,200", sizes: ["S", "M", "L", "XL", "XXL"], grid: [["White", "#FFFFFF", [22, 31, 4, 18, 9]], ["Sky Blue", "#BAE6FD", [14, 26, 19, 12, 3]], ["Black", "#111827", [30, 41, 35, 22, 16]]] },
  { name: "Slim Jeans", code: "JNS-014 · Men", on: 268, res: 20, tr: 0, val: "₹2,81,400", sizes: ["28", "30", "32", "34", "36"], grid: [["Indigo", "#3730A3", [12, 24, 6, 19, 8]], ["Black", "#111827", [9, 18, 22, 14, 5]]] },
  { name: "Printed Kurti", code: "KRT-022 · Women", on: 356, res: 12, tr: 40, val: "₹1,86,900", sizes: ["S", "M", "L", "XL", "XXL"], grid: [["Maroon", "#7F1D1D", [20, 8, 26, 17, 11]], ["Mustard", "#CA8A04", [15, 22, 18, 9, 4]], ["Teal", "#0F766E", [24, 30, 21, 12, 7]]] },
  { name: "Kids Tee", code: "KTS-005 · Kids", on: 198, res: 6, tr: 0, val: "₹48,500", sizes: ["2–3Y", "4–5Y", "6–7Y", "8–9Y", "10–11Y"], grid: [["Red", "#DC2626", [18, 14, 3, 12, 10]], ["Yellow", "#FACC15", [22, 19, 16, 8, 5]]] },
  { name: "School Uniform Set", code: "UNF-010 · Uniforms", on: 640, res: 180, tr: 0, val: "₹4,47,300", sizes: ["6Y", "8Y", "10Y", "12Y", "14Y"], grid: [["Navy", "#1E3A8A", [80, 96, 120, 88, 64]]] },
  { name: "Linen Saree", code: "SAR-031 · Women", on: 42, res: 2, tr: 6, val: "₹67,000", sizes: ["Free"], grid: [["Beige", "#E7D7B1", [18]], ["Off-white", "#F5F5F0", [22]]] },
];

const SWATCH: Record<string, string> = { white: "#FFFFFF", black: "#111827", red: "#DC2626", blue: "#2563EB", navy: "#1E3A8A", maroon: "#7F1D1D", green: "#16A34A", yellow: "#FACC15", grey: "#9CA3AF", gray: "#9CA3AF", beige: "#E7D7B1" };

/** Group live balances (one row per SKU per warehouse) into the size × colour view. */
function fromBalances(rows: ApiBalance[]): StockItem[] {
  const byItem = new Map<string, ApiBalance[]>();
  rows.forEach((r) => byItem.set(r.item, [...(byItem.get(r.item) ?? []), r]));
  return Array.from(byItem, ([name, rs]) => {
    const sizes = Array.from(new Set(rs.map((r) => r.size ?? "One size")));
    const colours = Array.from(new Set(rs.map((r) => r.colour ?? "—")));
    const grid: Grid = colours.map((c) => [c, SWATCH[c.toLowerCase()] ?? "#E2E8F0", sizes.map((z) => rs.filter((r) => (r.colour ?? "—") === c && (r.size ?? "One size") === z).reduce((t, r) => t + num(r.available), 0))]);
    const on = rs.reduce((t, r) => t + num(r.on_hand), 0);
    const av = rs.reduce((t, r) => t + num(r.available), 0);
    return { name, code: `${new Set(rs.map((r) => r.sku)).size} SKUs · ${Array.from(new Set(rs.map((r) => r.warehouse))).join(", ")}`, on, res: on - av, tr: 0, val: inr(rs.reduce((t, r) => t + num(r.value), 0)), sizes, grid };
  });
}

const cellTone = (v: number) => (v <= 5 ? "bg-red-100 text-red-800" : v <= 15 ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800");

type View = "stock" | "ledger" | "transfers" | "counts" | "reorder";

export function StockScreen() {
  const [sel, setSel] = useState(0);
  const [view, setView] = useState<View>("stock");
  const live = useApi<ApiBalance[]>("/inventory/balances");
  const rows = useMemo(() => (live.data ? fromBalances(live.data) : DATA), [live.data]);
  const d = rows[Math.min(sel, rows.length - 1)];
  return (
    <Main className="gap-[18px]">
      <PageHeader
        title="Stock on hand"
        description="Live balances from the stock ledger · all warehouses"
        iconKey="box"
        crumbs={[{ label: "Home", href: "/" }, { label: "Inventory", href: "/inventory" }, { label: "Stock on hand" }]}
        actions={
          <>
            <Button href="/inventory/adjustments">Stock adjustment</Button>
            <Button>Export</Button>
            <Button href="/inventory/transfers" variant="primary">New transfer</Button>
          </>
        }
      />
      <Tabs label="Inventory views" value={view} onChange={setView} tabs={[{ key: "stock", label: "Stock on hand" }, { key: "ledger", label: "Stock ledger" }, { key: "transfers", label: "Transfers · 2 in transit" }, { key: "counts", label: "Stock counts" }, { key: "reorder", label: "Reorder rules" }]} />
      <div className="flex flex-wrap items-center gap-2.5">
        <SearchBox placeholder="Search SKU, product or barcode" className="flex-[1_1_240px] border border-slate-300 bg-white" />
        <Select aria-label="Warehouse" className="w-auto" options={["All warehouses", "Main Warehouse", "Kochi Store"]} />
        <Select aria-label="Category" className="w-auto" options={["All categories", "Men", "Women", "Kids"]} />
        <Button>Low stock only</Button>
      </div>

      <div className="flex flex-wrap items-start gap-[18px]">
        <Card className="min-w-0 flex-[3_1_560px] overflow-hidden">
          <Table minWidth={680}>
            <thead>
              <tr><TH>Product</TH><TH>Variants</TH><TH right>On hand</TH><TH right>Reserved</TH><TH right>Available</TH><TH right>In transit</TH><TH right>Value</TH></tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const av = r.on - r.res;
                return (
                  <tr key={r.code} className={i === sel ? "bg-brand-50" : undefined}>
                    <TD>
                      <button type="button" aria-pressed={i === sel} onClick={() => setSel(i)} className="text-left">
                        <div className="font-semibold">{r.name}</div>
                        <div className="text-xs text-muted">{r.code}</div>
                      </button>
                    </TD>
                    <TD className="text-muted">{r.grid.length} colours × {r.sizes.length} sizes</TD>
                    <TD right>{r.on}</TD>
                    <TD right className="text-muted">{r.res}</TD>
                    <TD right className={cn("font-bold", av < 50 && "text-amber-700")}>{av}</TD>
                    <TD right className="text-muted">{r.tr || "—"}</TD>
                    <TD right>{r.val}</TD>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          <div className="flex items-center justify-between border-t border-slate-100 px-[18px] py-3 text-[13px] text-muted">
            <span>{live.data ? `${rows.length} products` : "Showing 1–6 of 412 products"}</span>
            <div className="flex gap-1.5"><Button size="sm">Previous</Button><Button size="sm">Next</Button></div>
          </div>
        </Card>

        <Card as="aside" className="flex min-w-0 flex-[2_1_360px] flex-col gap-3.5 p-5">
          {d ? (<>
          <div>
            <div className="text-xs font-semibold tracking-wide text-muted uppercase">Size × colour stock</div>
            <h2 className="mt-1 text-lg font-bold">{d.name} · {d.code.split(" ·")[0]}</h2>
            <p className="mt-0.5 text-[13px] text-muted">{live.data ? "Available pcs · all warehouses" : "Available pcs · Main Warehouse + Kochi Store"}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-1 text-center text-[13px]">
              <thead>
                <tr>
                  <th className="p-1 text-left font-semibold text-muted">Colour</th>
                  {d.sizes.map((z) => <th key={z} className="p-1 font-semibold text-muted">{z}</th>)}
                </tr>
              </thead>
              <tbody>
                {d.grid.map(([colour, sw, vals]) => (
                  <tr key={colour}>
                    <td className="p-1 text-left">
                      <span className="inline-flex items-center gap-2 font-semibold"><span className="h-3.5 w-3.5 rounded border border-slate-300" style={{ background: sw }} />{colour}</span>
                    </td>
                    {vals.map((v, i) => <td key={i} className={cn("rounded-md px-1 py-2.5 font-semibold", cellTone(v))}>{v}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-muted">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-red-100" />Below reorder (≤5)</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-amber-100" />Low (6–15)</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-green-100" />Healthy</span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button href="/inventory/transfers" className="flex-1">Transfer selected sizes</Button>
            <Button href="/purchase/requests" variant="primary" className="flex-1">Reorder low sizes</Button>
          </div>
          </>) : <p className="text-[13px] text-muted">No stock yet. Post a goods receipt to bring items in.</p>}
        </Card>
      </div>
      {live.error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-[13px] text-red-800">{live.error.message}</p> : null}
      {live.data ? null : <SampleNote>Tap a product to see its size × colour matrix. Figures are sample data.</SampleNote>}
    </Main>
  );
}
