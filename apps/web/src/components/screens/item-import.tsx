"use client";

import { useState } from "react";
import { ArrowLeftRight, Check, Database, FileSpreadsheet } from "lucide-react";
import { Main } from "@/components/shell/main";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, Kpi, KpiGrid } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { Pills } from "@/components/ui/tabs";
import { Table, TD, TH } from "@/components/ui/table";
import { cn } from "@/lib/utils";

type Source = "file" | "db" | "erp";

const SOURCES = [
  { key: "file" as const, title: "Excel or CSV file", text: "Upload a sheet exported from anywhere. Use our template for the quickest match.", Icon: FileSpreadsheet },
  { key: "db" as const, title: "Existing database", text: "Read items directly from Tally, Busy, Marg or your own SQL database.", Icon: Database },
  { key: "erp" as const, title: "Another ERP or POS", text: "Use the export file from Zoho, Vyapar or another billing app – we know their columns.", Icon: ArrowLeftRight },
];
const DBS = ["Tally Prime", "Busy", "Marg ERP", "Microsoft SQL Server", "MySQL"];
const WHAT = [["Items & variants", true], ["Barcodes", true], ["Units & conversions", true], ["Prices", true], ["Opening stock", true], ["Images", false]] as const;

// Column mapping suggested by the importer (sample).
const MAP = [
  ["Item Name", "Cotton Shirt", "Item name"], ["Item Code", "SHR-001", "Item code"], ["Barcode", "8901234560016", "Barcode number"],
  ["HSN", "6205", "HSN code"], ["Size", "L", "Variant · Size"], ["Colour", "White", "Variant · Colour"], ["Unit", "Nos", "Base unit → Pcs"],
  ["Pack", "24", "Carton = 24 Pcs"], ["MRP", "899", "Retail (MRP) price"], ["Purchase Rate", "410", "Cost price"],
  ["Opening Qty", "22", "Opening stock · Main Warehouse"], ["Remarks", "old code A12", "— Not imported —"],
];
const FIELDS = ["Item name", "Item code", "Barcode number", "HSN code", "Variant · Size", "Variant · Colour", "Base unit → Pcs", "Carton = 24 Pcs", "Retail (MRP) price", "Cost price", "Opening stock · Main Warehouse", "— Not imported —"];

// Validation results from the dry run (sample).
const ERRORS = [
  { row: "14", item: "Slim Jeans · Indigo · 32", bc: "8901234560023", problem: "Same barcode as row 9 – keep one or give a new barcode", cls: "text-red-700" },
  { row: "88", item: "Kids Tee · Red", bc: "—", problem: "No barcode – we can generate one (EAN-13)", cls: "text-amber-700" },
  { row: "212", item: "Linen Saree", bc: "8901234561099", problem: "Unit “Nos” – matched to Pcs automatically", cls: "text-green-700" },
  { row: "640", item: "Leather Belt · Brown · 34", bc: "8901234562210", problem: "HSN missing – will use category default 4203", cls: "text-amber-700" },
];

const STEPS = ["Choose source", "Match columns", "Check rows", "Import"];

export function ItemImport() {
  const [step, setStep] = useState(1);
  const [src, setSrc] = useState<Source>("db");
  const [db, setDb] = useState("Tally Prime");

  return (
    <Main narrow className="gap-[18px]">
      <PageHeader
        title="Import items"
        description="Bring your item master from Excel or straight from the software you use today. Nothing is saved until you confirm."
        iconKey="up"
        crumbs={[{ label: "Home", href: "/" }, { label: "Inventory", href: "/inventory" }, { label: "Items", href: "/inventory/items" }, { label: "Import" }]}
      />

      <ol aria-label="Import steps" className="flex flex-wrap gap-2">
        {STEPS.map((t, i) => {
          const n = i + 1;
          const on = n === step;
          const done = n < step;
          return (
            <li key={t} className="flex-[1_1_180px]">
              <button type="button" aria-current={on ? "step" : undefined} onClick={() => setStep(n)} className={cn("flex min-h-[52px] w-full items-center gap-2.5 rounded-lg border-2 px-3.5 text-left", on ? "border-brand-600 bg-brand-50" : "border-line bg-white")}>
                <span className={cn("flex h-7 w-7 flex-none items-center justify-center rounded-full text-[13px] font-bold", on ? "bg-brand-600 text-white" : done ? "bg-green-100 text-green-800" : "bg-slate-100 text-muted")}>
                  {done ? <Check size={14} aria-hidden="true" /> : n}
                </span>
                <span className="text-sm font-semibold">{t}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {step === 1 ? (
        <>
          <div role="radiogroup" aria-label="Where are your items now?" className="grid gap-3.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
            {SOURCES.map(({ key, title, text, Icon }) => (
              <button key={key} type="button" role="radio" aria-checked={src === key} onClick={() => setSrc(key)} className={cn("flex flex-col gap-2.5 rounded-2xl border-2 p-[18px] text-left", src === key ? "border-brand-600 bg-brand-50" : "border-line bg-white")}>
                <span className="flex h-[46px] w-[46px] items-center justify-center rounded-xl bg-brand-100 text-brand-700"><Icon size={24} aria-hidden="true" /></span>
                <span className="text-base font-bold">{title}</span>
                <span className="text-[13px] leading-snug text-muted">{text}</span>
              </button>
            ))}
          </div>

          {src === "db" ? (
            <Card className="flex flex-col gap-3.5 p-5">
              <h2 className="text-base font-semibold">Connect to your existing software</h2>
              <Pills label="Software" options={DBS.map((d) => ({ key: d, label: d }))} value={db} onChange={setDb} />
              <div className="grid gap-3.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
                <Field label="Server / computer name"><Input defaultValue="SHOP-PC\TALLY" /></Field>
                <Field label="Company / database"><Input defaultValue="ABC Clothing 2026" /></Field>
                <Field label="User name"><Input placeholder="Read-only user" /></Field>
                <Field label="Password"><Input type="password" placeholder="Not stored after import" autoComplete="off" /></Field>
              </div>
              <fieldset className="flex flex-col gap-1.5">
                <legend className="text-[13px] font-semibold">What to bring across</legend>
                <div className="flex flex-wrap gap-3.5 text-[13px]">
                  {WHAT.map(([t, on]) => (
                    <label key={t} className="flex min-h-9 items-center gap-2"><input type="checkbox" defaultChecked={on} className="h-[18px] w-[18px] accent-brand-600" />{t}</label>
                  ))}
                </div>
              </fieldset>
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <span className="rounded-lg bg-green-100 px-3 py-2 text-[13px] font-semibold text-green-900">Connected · 1,248 items and 3,960 barcodes found</span>
                <Button>Test connection</Button>
              </div>
              <p className="text-xs text-muted">We only read from your old software – nothing there is changed. A one-time desktop connector is used when the data sits on a shop computer.</p>
            </Card>
          ) : (
            <Card className="flex flex-col gap-3.5 p-5">
              <div className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-400 bg-slate-50 px-4 py-8 text-center">
                <span className="text-[15px] font-semibold">Drop your {src === "erp" ? "export" : "Excel or CSV"} file here</span>
                <span className="text-[13px] text-muted">.xlsx, .xls or .csv · up to 50,000 rows</span>
                <label className="mt-1.5 inline-flex min-h-11 cursor-pointer items-center rounded-lg bg-brand-600 px-[18px] text-sm font-semibold text-white">
                  Choose file
                  <input type="file" accept=".xlsx,.xls,.csv" className="sr-only" />
                </label>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2.5 text-[13px] text-muted">
                <span>Not sure about the columns? Start from our template – it already has Barcode, Size, Colour and Unit columns.</span>
                <Button variant="ghost">Download Excel template</Button>
              </div>
            </Card>
          )}
        </>
      ) : null}

      {step === 2 ? (
        <Card>
          <CardHeader title="Match your columns to item fields" right={<span className="text-[13px] text-muted">We matched 11 of 12 automatically</span>} />
          <Table minWidth={620}>
            <thead><tr><TH>Your column</TH><TH>Sample value</TH><TH>Goes into</TH></tr></thead>
            <tbody>
              {MAP.map(([col, sample, field]) => (
                <tr key={col}>
                  <TD className="font-semibold">{col}</TD>
                  <TD className="text-muted">{sample}</TD>
                  <TD><Select aria-label={`Field for ${col}`} defaultValue={field} options={FIELDS} className={cn("max-w-xs", field.startsWith("—") && "border-amber-500")} /></TD>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      ) : null}

      {step === 3 ? (
        <>
          <KpiGrid min={200}>
            <Kpi label="Rows read" value="1,248" />
            <Kpi label="Ready to import" value={<span className="text-green-700">1,231</span>} />
            <Kpi label="Need a look" value={<span className="text-amber-700">17</span>} />
            <Kpi label="Already in system" value={<span className="text-blue-800">42 (will update)</span>} />
          </KpiGrid>
          <Card>
            <CardHeader title="Rows that need a look" right={<label className="flex items-center gap-2 text-[13px]">If the item already exists<Select className="min-h-9 w-auto" options={["Update it", "Skip it"]} /></label>} />
            <Table minWidth={620}>
              <thead><tr><TH>Row</TH><TH>Item</TH><TH>Barcode</TH><TH>Problem &amp; fix</TH></tr></thead>
              <tbody>
                {ERRORS.map((e) => (
                  <tr key={e.row}><TD className="text-muted">{e.row}</TD><TD className="font-semibold">{e.item}</TD><TD className="tabular-nums">{e.bc}</TD><TD className={e.cls}>{e.problem}</TD></tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </>
      ) : null}

      {step === 4 ? (
        <Card className="flex flex-col items-center gap-2.5 p-7 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-700"><Check size={28} strokeWidth={2.4} aria-hidden="true" /></span>
          <h2 className="text-xl font-bold">1,231 items imported</h2>
          <p className="text-sm text-muted">3,904 SKUs with barcodes · opening stock ₹38,60,000 posted to Main Warehouse · 17 rows saved to a file to fix later.</p>
          <div className="mt-1.5 flex flex-wrap justify-center gap-2.5"><Button>Download skipped rows</Button><Button href="/inventory/items" variant="primary">Go to items</Button></div>
        </Card>
      ) : null}

      <div className="flex flex-wrap justify-between gap-2.5">
        <Button onClick={() => setStep(Math.max(1, step - 1))} disabled={step === 1}>Back</Button>
        {step < 4 ? (
          <Button variant="primary" onClick={() => setStep(step + 1)}>{step === 3 ? "Import 1,231 items" : "Next"}</Button>
        ) : (
          <Button variant="primary" href="/inventory/items">Done</Button>
        )}
      </div>
    </Main>
  );
}
