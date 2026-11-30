"use client";

import { useState, type ChangeEvent } from "react";
import { Upload } from "lucide-react";
import { Main } from "@/components/shell/main";
import { PageHeader } from "@/components/shell/page-header";
import { Barcode } from "@/components/ui/barcode";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { Tabs } from "@/components/ui/tabs";
import { Table, TD, TH } from "@/components/ui/table";
import { generateEan13, isValidEan13 } from "@/lib/barcode";

type Tab = "units" | "variants" | "pricing" | "stock";

// Sample master data – replace with GET /api/v1/units, /attributes, /price-lists
const UNITS = [
  { u: "Pcs (base)", c: "1 Pcs", p: true, s: true, b: "Per variant" },
  { u: "Box", c: "1 Box = 6 Pcs", p: false, s: true, b: "8901234560016" },
  { u: "Dozen", c: "1 Dozen = 12 Pcs", p: true, s: true, b: "—" },
  { u: "Carton", c: "1 Carton = 24 Pcs", p: true, s: true, b: "8901234560023" },
];
const UOM = [["Pcs", "Pieces", "0 dec"], ["Box", "Box", "0 dec"], ["Dzn", "Dozen", "0 dec"], ["Ctn", "Carton", "0 dec"], ["Mtr", "Metre (fabric)", "2 dec"], ["Set", "Set (uniform)", "0 dec"]];
const SIZES = ["S", "M", "L", "XL", "XXL"];
const COLOURS = [["Black", "#111827"], ["Navy", "#1E3A8A"], ["White", "#FFFFFF"]];
const PRICES = [["Retail (MRP)", "Pcs", "₹649"], ["Wholesale", "Box (6)", "₹2,940"], ["Distributor", "Carton (24)", "₹10,800"], ["Online store", "Pcs", "₹599"]];

export function ItemForm() {
  const [tab, setTab] = useState<Tab>("units");
  const [barcode, setBarcode] = useState("8901234560037");
  const [serial, setSerial] = useState(38);
  const skus = SIZES.flatMap((z) => COLOURS.map(([c]) => ({ z, c })));

  return (
    <Main className="gap-[18px]">
      <PageHeader
        title="New item"
        description="Fill the basics, then set units, variants, prices and tracking in the tabs below."
        iconKey="tag"
        crumbs={[{ label: "Home", href: "/" }, { label: "Inventory", href: "/inventory" }, { label: "Items", href: "/inventory/items" }, { label: "New" }]}
        actions={
          <>
            <Button href="/inventory/items/import" variant="ghost" className="border-slate-300 bg-white">
              <Upload size={16} aria-hidden="true" /> Import items
            </Button>
            <Button href="/inventory/items">Cancel</Button>
            <Button>Save draft</Button>
            <Button variant="primary">Save item · create {skus.length} SKUs</Button>
          </>
        }
      />

      <Card className="grid gap-4 p-5" as="section">
        <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))" }}>
          <Field label="Item name" required><Input defaultValue="Polo T-shirt" /></Field>
          <Field label="Item code" required hint="Auto from series ITM · editable"><Input defaultValue="POL-021" /></Field>
          <Field label="Item type"><Select options={["Stock item (goods)", "Service", "Non-stock"]} /></Field>
          <Field label="Category" required><Select options={["Men › T-shirts"]} /></Field>
          <Field label="Brand"><Select options={["Urban Thread"]} /></Field>
          <Field label="HSN code" required><Input defaultValue="6105" /></Field>
          <Field label="Fabric"><Select options={["Cotton pique"]} /></Field>
          <Field label="Season"><Select options={["All season"]} /></Field>
        </div>

        <div className="flex flex-wrap items-end gap-4 rounded-lg border border-line bg-slate-50 p-3.5">
          <Field label="Barcode number" hint="Scan the supplier’s barcode or generate one" className="flex-[1_1_220px]">
            <Input
              value={barcode}
              inputMode="numeric"
              onChange={(e: ChangeEvent<HTMLInputElement>) => setBarcode(e.target.value.replace(/\D/g, "").slice(0, 13))}
              aria-invalid={!isValidEan13(barcode)}
              className="text-[15px] tracking-wider tabular-nums"
            />
          </Field>
          <Field label="Barcode type" className="flex-[0_1_170px]"><Select options={["EAN-13", "Code 128", "UPC-A"]} /></Field>
          <Button
            variant="ghost"
            className="border-slate-300 bg-white"
            onClick={() => {
              setBarcode(generateEan13("890123456", serial));
              setSerial(serial + 1);
            }}
          >
            Generate
          </Button>
          <Barcode value={barcode} />
          <Button variant="dark">Print labels</Button>
          <p className="basis-full text-xs text-muted">This is the item’s main barcode. Every size and colour gets its own barcode in the Variants tab, and each packing unit (Box, Carton) can have one too.</p>
        </div>
      </Card>

      <Tabs label="Item details" value={tab} onChange={setTab} tabs={[{ key: "units", label: "Units & packing" }, { key: "variants", label: "Variants (size × colour)" }, { key: "pricing", label: "Pricing & tax" }, { key: "stock", label: "Stock control & accounts" }]} />

      {tab === "units" ? (
        <div className="flex flex-wrap items-start gap-[18px]">
          <Card className="flex min-w-0 flex-[3_1_520px] flex-col gap-3.5 p-5">
            <h2 className="text-base font-semibold">Units &amp; packing</h2>
            <div className="flex flex-wrap gap-4">
              <Field label="Base unit (stock is kept in this)" required className="flex-[1_1_200px]"><Select options={["Pcs – Pieces (0 decimals)"]} /></Field>
              <Field label="Default purchase unit" className="flex-[1_1_200px]"><Select options={["Carton (24 Pcs)"]} /></Field>
              <Field label="Default sales unit" className="flex-[1_1_200px]"><Select options={["Pcs (retail) · Box (wholesale)"]} /></Field>
            </div>
            <Table minWidth={560}>
              <thead><tr><TH>Unit</TH><TH>Conversion</TH><TH className="text-center">Purchase</TH><TH className="text-center">Sales</TH><TH>Barcode</TH></tr></thead>
              <tbody>
                {UNITS.map((u) => (
                  <tr key={u.u}>
                    <TD className="font-semibold">{u.u}</TD>
                    <TD>{u.c}</TD>
                    <TD className="text-center"><input type="checkbox" aria-label={`Use ${u.u} for purchase`} defaultChecked={u.p} className="h-[18px] w-[18px] accent-brand-600" /></TD>
                    <TD className="text-center"><input type="checkbox" aria-label={`Use ${u.u} for sales`} defaultChecked={u.s} className="h-[18px] w-[18px] accent-brand-600" /></TD>
                    <TD className="text-muted tabular-nums">{u.b}</TD>
                  </tr>
                ))}
              </tbody>
            </Table>
            <Button variant="ghost" className="self-start border-dashed border-slate-400">+ Add packing unit</Button>
            <div className="rounded-lg bg-brand-50 px-3.5 py-3 text-[13px] text-navy-800">Example: buying 2 Cartons adds 48 Pcs to stock. Selling 3 Boxes removes 18 Pcs. Reports can show either unit.</div>
          </Card>
          <Card as="aside" className="flex min-w-0 flex-[1_1_280px] flex-col gap-2.5 p-5">
            <div className="flex items-center justify-between"><h2 className="text-base font-semibold">Units master</h2><Button size="sm" href="/inventory/units" variant="ghost">+ New unit</Button></div>
            <p className="text-xs text-muted">Shared by all items of this business.</p>
            {UOM.map(([c, n, d]) => (
              <div key={c} className="flex justify-between border-t border-slate-100 py-2 text-[13px]"><span><strong>{c}</strong> · {n}</span><span className="text-muted">{d}</span></div>
            ))}
          </Card>
        </div>
      ) : null}

      {tab === "variants" ? (
        <Card className="flex flex-col gap-3.5 p-5">
          <h2 className="text-base font-semibold">Variants – size × colour</h2>
          <div className="flex flex-col gap-2.5">
            <span className="text-[13px] font-semibold">Sizes</span>
            <div className="flex flex-wrap gap-2">{SIZES.map((z) => <span key={z} className="rounded-full bg-brand-600 px-3.5 py-2 text-[13px] font-semibold text-white">{z}</span>)}<Button size="sm" variant="ghost" className="rounded-full border-dashed border-slate-400">+ Size</Button></div>
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="text-[13px] font-semibold">Colours</span>
            <div className="flex flex-wrap gap-2">{COLOURS.map(([n, sw]) => <span key={n} className="flex items-center gap-2 rounded-full border border-slate-300 py-1.5 pr-3.5 pl-2 text-[13px] font-semibold"><span className="h-[18px] w-[18px] rounded-full border border-slate-300" style={{ background: sw }} />{n}</span>)}<Button size="sm" variant="ghost" className="rounded-full border-dashed border-slate-400">+ Colour</Button></div>
          </div>
          <Table minWidth={560}>
            <thead><tr><TH>SKU</TH><TH>Size</TH><TH>Colour</TH><TH>Barcode</TH><TH className="text-center">Active</TH></tr></thead>
            <tbody>
              {skus.slice(0, 6).map((k, i) => (
                <tr key={k.z + k.c}>
                  <TD className="font-semibold">POL-021-{k.c.slice(0, 3).toUpperCase()}-{k.z}</TD>
                  <TD>{k.z}</TD>
                  <TD>{k.c}</TD>
                  <TD className="text-muted tabular-nums">{generateEan13("890123456", 100 + i)}</TD>
                  <TD className="text-center"><input type="checkbox" aria-label="Active" defaultChecked className="h-[18px] w-[18px] accent-brand-600" /></TD>
                </tr>
              ))}
            </tbody>
          </Table>
          <span className="text-xs text-muted">{skus.length} SKUs will be created ({SIZES.length} sizes × {COLOURS.length} colours), each with its own barcode. Showing first 6.</span>
        </Card>
      ) : null}

      {tab === "pricing" ? (
        <Card className="flex flex-col gap-3.5 p-5">
          <h2 className="text-base font-semibold">Pricing &amp; tax</h2>
          <Table minWidth={560}>
            <thead><tr><TH>Price list</TH><TH>Unit</TH><TH right>Price</TH><TH>Tax</TH><TH>Effective from</TH></tr></thead>
            <tbody>{PRICES.map(([l, u, p]) => <tr key={l}><TD className="font-semibold">{l}</TD><TD>{u}</TD><TD right>{p}</TD><TD>GST 5%</TD><TD className="text-muted">01 Dec 2026</TD></tr>)}</tbody>
          </Table>
          <div className="rounded-lg bg-amber-50 px-3.5 py-3 text-[13px] text-amber-900">GST slab follows the selling price per piece (set in Tax rules). Purchase cost: ₹410 per Pcs (last GRN).</div>
        </Card>
      ) : null}

      {tab === "stock" ? (
        <Card className="grid gap-4 p-5" as="section">
          <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
            <Check label="Track stock by variant" on />
            <Check label="Batch / lot tracking" />
            <Check label="Serial numbers" />
            <Field label="Valuation method"><Select options={["Weighted average", "FIFO"]} /></Field>
            <Field label="Negative stock"><Select options={["Not allowed", "Allow with approval"]} /></Field>
            <Field label="Reorder level (per variant)"><Input defaultValue="25 Pcs · Main Warehouse" /></Field>
            <Field label="Sales account"><Select options={["4100 · Sales – Garments"]} /></Field>
            <Field label="Purchase / stock account"><Select options={["1300 · Inventory – Garments"]} /></Field>
            <Field label="Cost of goods sold account"><Select options={["5100 · COGS – Garments"]} /></Field>
          </div>
        </Card>
      ) : null}
    </Main>
  );
}

function Check({ label, on }: { label: string; on?: boolean }) {
  return (
    <label className="flex min-h-11 items-center justify-between gap-2.5 text-[13px] font-semibold">
      {label}
      <input type="checkbox" defaultChecked={on} className="h-5 w-5 accent-brand-600" />
    </label>
  );
}
