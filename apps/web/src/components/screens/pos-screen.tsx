"use client";

import Link from "next/link";
import { useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { ChevronLeft, Minus, Plus, ScanBarcode, Shirt, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Pills } from "@/components/ui/tabs";
import { api, ApiError, num, useApi, useLive, type ApiBalance, type ApiBranch, type ApiItem, type ApiPage, type ApiWarehouse } from "@/lib/api";
import { cn, inr } from "@/lib/utils";

type Product = { id: string; name: string; variant: string; barcode: string; price: number; stock: number; cat: string; tint: string; tax?: number };

// Sample catalogue, shown until someone signs in to the API (then GET /items + /inventory/balances)
const SAMPLE: Product[] = [
  { id: "p1", name: "Cotton Shirt", variant: "White · L", barcode: "8901234560016", price: 899, stock: 4, cat: "Men", tint: "#EFF6FF" },
  { id: "p2", name: "Slim Jeans", variant: "Indigo · 32", barcode: "8901234560023", price: 1499, stock: 6, cat: "Men", tint: "#EEF2FF" },
  { id: "p3", name: "Printed Kurti", variant: "Maroon · M", barcode: "8901234560047", price: 749, stock: 18, cat: "Women", tint: "#FDF2F8" },
  { id: "p4", name: "Linen Saree", variant: "Beige · Free size", barcode: "8901234560054", price: 2299, stock: 9, cat: "Women", tint: "#FEF9C3" },
  { id: "p5", name: "Kids Tee", variant: "Red · 6–7Y", barcode: "8901234560061", price: 349, stock: 3, cat: "Kids", tint: "#FEF2F2" },
  { id: "p6", name: "School Uniform Set", variant: "Navy · 10Y", barcode: "8901234560078", price: 999, stock: 40, cat: "Uniforms", tint: "#F0FDF4" },
  { id: "p7", name: "Leather Belt", variant: "Brown · 34", barcode: "8901234560085", price: 499, stock: 25, cat: "Accessories", tint: "#FFF7ED" },
  { id: "p8", name: "Polo T-shirt", variant: "Black · M", barcode: "8901234560037", price: 649, stock: 31, cat: "Men", tint: "#F1F5F9" },
];
const CATS = ["All", "Men", "Women", "Kids", "Uniforms", "Accessories"];
const PAYS = ["Cash", "UPI", "Card", "Credit"];
const GST_RATE = 0.05; // sample: inclusive GST, split CGST + SGST

const TINTS = ["#EFF6FF", "#EEF2FF", "#FDF2F8", "#FEF9C3", "#FEF2F2", "#F0FDF4", "#FFF7ED", "#F1F5F9"];

/** Live catalogue for the signed-in company: every variant of every active item, with stock in the counter warehouse. */
function useLiveCatalog() {
  const live = useLive();
  const items = useApi<ApiPage<ApiItem>>("/items?limit=200");
  const warehouses = useApi<ApiWarehouse[]>("/org/warehouses");
  const branches = useApi<ApiBranch[]>("/org/branches");
  const warehouse = warehouses.data?.find((w) => w.code === "STORE") ?? warehouses.data?.[0];
  const balances = useApi<ApiBalance[]>(warehouse ? `/inventory/balances?warehouse_id=${warehouse.id}` : null);
  const catalog = useMemo<Product[] | null>(() => {
    if (!items.data || !balances.data) return null;
    const stock = new Map(balances.data.map((b) => [b.sku, num(b.available)]));
    return items.data.items
      .filter((i) => i.status === "active")
      .flatMap((i, n) =>
        i.variants.map((v) => ({
          id: v.id, name: i.name, variant: [v.colour, v.size].filter(Boolean).join(" · ") || v.sku, barcode: v.barcode ?? "",
          price: num(i.mrp), stock: stock.get(v.sku) ?? 0, cat: i.category ?? "Other", tint: TINTS[n % TINTS.length], tax: num(i.tax_rate) / 100,
        })),
      );
  }, [items.data, balances.data]);
  const error = items.error ?? warehouses.error ?? branches.error ?? balances.error;
  return { live, catalog, warehouse, branch: branches.data?.find((b) => b.id === warehouse?.branch_id) ?? branches.data?.[0], error, reload: balances.reload };
}

export function PosScreen() {
  const liveData = useLiveCatalog();
  const live = liveData.live;
  const CATALOG = live ? (liveData.catalog ?? []) : SAMPLE;
  const cats = live ? ["All", ...Array.from(new Set(CATALOG.map((p) => p.cat)))] : CATS;
  const pays = live ? PAYS.filter((p) => p !== "Credit") : PAYS;
  const [cat, setCat] = useState("All");
  const [pay, setPay] = useState("Cash");
  const [cart, setCart] = useState<Record<string, number>>(live ? {} : { p1: 2, p3: 1 });
  const [scan, setScan] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const billRef = useRef<string | null>(null); // same reference on retry, so a bill is never posted twice

  const checkout = async () => {
    if (!live) {
      setMessage({ ok: true, text: "Demo only: sign in to post real bills." });
      return;
    }
    if (!liveData.branch || !liveData.warehouse) return;
    billRef.current ??= crypto.randomUUID();
    setBusy(true);
    setMessage(null);
    try {
      const inv = await api<{ number: string; grand_total: string }>("/sales/pos-checkout", {
        body: {
          client_ref: billRef.current, branch_id: liveData.branch.id, warehouse_id: liveData.warehouse.id, payment_mode: pay.toLowerCase(),
          lines: Object.entries(cart).map(([variant_id, quantity]) => ({ variant_id, quantity: String(quantity) })),
        },
      });
      billRef.current = null;
      setCart({});
      setMessage({ ok: true, text: `Bill ${inv.number} saved · ${inr(num(inv.grand_total))}` });
      liveData.reload();
    } catch (e) {
      setMessage({ ok: false, text: e instanceof ApiError ? e.message : "Could not save the bill. Try again." });
    } finally {
      setBusy(false);
    }
  };

  const add = (id: string, d: number) => {
    billRef.current = null; // the cart changed, so this is a new bill
    setMessage(null);
    setCart((c) => {
      const next = { ...c, [id]: Math.max(0, (c[id] ?? 0) + d) };
      if (!next[id]) delete next[id];
      return next;
    });
  };

  const onScan = () => {
    const hit = CATALOG.find((p) => p.barcode === scan.trim() || p.name.toLowerCase().includes(scan.trim().toLowerCase()));
    if (hit && scan.trim()) add(hit.id, 1);
    setScan("");
  };

  const lines = CATALOG.filter((p) => cart[p.id]);
  const gross = lines.reduce((t, p) => t + p.price * cart[p.id], 0);
  const tax = Math.round(lines.reduce((t, p) => t + (p.price * cart[p.id] - (p.price * cart[p.id]) / (1 + (p.tax ?? GST_RATE))), 0));
  const count = lines.reduce((a, p) => a + cart[p.id], 0);

  return (
    <>
      <header className="flex flex-wrap items-center gap-3.5 bg-navy-950 px-5 py-2.5 text-slate-200">
        <Link href="/sales" aria-label="Back to Sales" className="flex h-11 w-11 items-center justify-center rounded-lg bg-navy-900 text-white">
          <ChevronLeft size={18} aria-hidden="true" />
        </Link>
        <div className="flex flex-col">
          <span className="text-base font-bold text-white">POS · Counter 2</span>
          <span className="text-xs text-slate-400">{live ? `${liveData.branch?.name ?? "…"} · ${liveData.warehouse?.name ?? ""}` : "Kochi Branch · Session opened 9:02 AM · Cashier: Meera"}</span>
        </div>
        <div className="ml-auto flex flex-wrap gap-2 text-xs">
          {["F2 Search", "F4 Customer", "F6 Discount", "F8 Pay"].map((k) => (
            <span key={k} className="rounded-md bg-navy-900 px-2.5 py-1.5">{k}</span>
          ))}
          <span className="flex items-center gap-1.5 rounded-md bg-green-900 px-2.5 py-1.5 text-green-100">
            <span className="h-2 w-2 rounded-full bg-green-400" />Online
          </span>
        </div>
      </header>

      <div className="flex flex-1 flex-wrap gap-4 px-5 py-4">
        <section className="flex min-w-0 flex-[999_1_560px] flex-col gap-3.5">
          <label className="flex min-h-14 items-center gap-2.5 rounded-xl border-2 border-brand-600 bg-white px-4">
            <ScanBarcode size={22} className="text-brand-600" aria-hidden="true" />
            <input
              aria-label="Scan barcode or search product"
              placeholder="Scan barcode or type product name / SKU"
              value={scan}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setScan(e.target.value)}
              onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => e.key === "Enter" && onScan()}
              autoFocus
              className="flex-1 bg-transparent text-base outline-none"
            />
            <span className="text-xs text-muted">Enter ↵ to add</span>
          </label>

          {liveData.error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-[13px] text-red-800">{liveData.error.message}</p> : null}
          {live && !liveData.catalog && !liveData.error ? <p className="text-[13px] text-muted">Loading items…</p> : null}
          <Pills label="Category" options={cats.map((c) => ({ key: c, label: c }))} value={cat} onChange={setCat} />

          <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
            {CATALOG.filter((p) => cat === "All" || p.cat === cat).map((p) => (
              <button key={p.id} type="button" onClick={() => add(p.id, 1)} className="flex flex-col gap-2 rounded-xl border border-line bg-white p-3 text-left hover:border-brand-600">
                <span className="flex h-[84px] items-center justify-center rounded-lg" style={{ background: p.tint }}>
                  <Shirt size={34} strokeWidth={1.6} className="text-slate-700" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold">{p.name}</span>
                <span className="text-xs text-muted">{p.variant}</span>
                <span className="flex items-center justify-between">
                  <span className="text-[15px] font-bold">{inr(p.price)}</span>
                  <span className={cn("text-xs font-semibold", p.stock < 10 ? "text-red-700" : "text-green-700")}>{p.stock} in stock</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <aside aria-label="Cart" className="flex max-w-full flex-[1_1_380px] flex-col overflow-hidden rounded-2xl border border-line bg-white">
          <div className="flex items-center gap-2.5 border-b border-line px-4 py-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-navy-800"><User size={18} aria-hidden="true" /></span>
            <div className="flex flex-1 flex-col">
              <span className="text-sm font-semibold">Walk-in customer</span>
              <span className="text-xs text-muted">Retail price list</span>
            </div>
            <Button size="sm" variant="ghost">Change</Button>
          </div>

          <div className="flex min-h-[220px] flex-1 flex-col px-4 py-1.5">
            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-1.5 py-8 text-center text-[13px] text-muted">
                <span className="text-[15px] font-semibold text-ink">Cart is empty</span>Scan a barcode or tap a product to add it.
              </div>
            ) : (
              lines.map((p) => (
                <div key={p.id} className="flex items-center gap-2.5 border-b border-slate-100 py-3">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-sm font-semibold">{p.name}</span>
                    <span className="text-xs text-muted">{p.variant} · {inr(p.price)}</span>
                  </div>
                  <div className="flex items-center rounded-lg border border-slate-300">
                    <button type="button" aria-label={`Decrease ${p.name}`} onClick={() => add(p.id, -1)} className="flex h-9 w-9 items-center justify-center"><Minus size={14} aria-hidden="true" /></button>
                    <span className="min-w-6 text-center text-sm font-semibold">{cart[p.id]}</span>
                    <button type="button" aria-label={`Increase ${p.name}`} onClick={() => add(p.id, 1)} className="flex h-9 w-9 items-center justify-center"><Plus size={14} aria-hidden="true" /></button>
                  </div>
                  <span className="w-[72px] text-right text-sm font-semibold tabular-nums">{inr(p.price * cart[p.id])}</span>
                </div>
              ))
            )}
          </div>

          <div className="flex flex-col gap-2 border-t border-line bg-slate-50 px-4 py-3.5 text-sm">
            <Row label="Items" value={String(count)} />
            <Row label="Subtotal" value={inr(gross - tax)} />
            <div className="flex justify-between"><span className="text-muted">Discount</span><button type="button" className="font-semibold text-brand-700">+ Add discount</button></div>
            <Row label={live ? "GST included (CGST + SGST)" : "GST 5% (CGST + SGST)"} value={inr(tax)} />
            <div className="flex items-baseline justify-between border-t border-dashed border-slate-300 pt-2">
              <span className="font-semibold">Total payable</span>
              <span className="text-[26px] font-bold">{inr(gross)}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 px-4 py-3.5">
            <div role="group" aria-label="Payment method" className={cn("grid gap-2", pays.length === 4 ? "grid-cols-4" : "grid-cols-3")}>
              {pays.map((m) => (
                <button key={m} type="button" aria-pressed={pay === m} onClick={() => setPay(m)} className={cn("min-h-12 rounded-lg border-2 text-[13px] font-semibold", pay === m ? "border-brand-600 bg-brand-50" : "border-line bg-white")}>
                  {m}
                </button>
              ))}
            </div>
            <div className="flex gap-2.5">
              <Button size="lg">Hold</Button>
              <Button size="lg" variant="primary" className="flex-1" disabled={!lines.length || busy} onClick={checkout}>
                {busy ? "Saving…" : `Pay ${inr(gross)} · ${pay} (F8)`}
              </Button>
            </div>
            {message ? <p role="status" className={cn("rounded-lg px-3 py-2 text-center text-[13px] font-semibold", message.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800")}>{message.text}</p> : null}
            <span className="text-center text-xs text-muted">Invoice prints on thermal printer · stock and journal post automatically</span>
          </div>
        </aside>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted">{label}</span>
      <span>{value}</span>
    </div>
  );
}
