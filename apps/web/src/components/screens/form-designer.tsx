"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/form";
import { cn } from "@/lib/utils";

type FieldDef = { label: string; key: string; type: string; required: boolean; core: boolean; ph: string; ruleField: string; ruleVal: string; valid: string; msg: string };

// Form metadata (plan §12 – form_definitions / form_versions). Sample draft v4 of the clothing product form.
const FIELDS: Record<string, FieldDef> = {
  name: { label: "Product name", key: "name", type: "Text", required: true, core: true, ph: "e.g. Cotton Shirt", ruleField: "Always", ruleVal: "shown", valid: "2–120 characters", msg: "Enter a product name" },
  category: { label: "Category", key: "category_id", type: "Lookup", required: true, core: true, ph: "Men / Women / Kids…", ruleField: "Always", ruleVal: "shown", valid: "Must be an active category", msg: "Choose a category" },
  brand: { label: "Brand", key: "brand_id", type: "Lookup", required: false, core: true, ph: "Select brand", ruleField: "Always", ruleVal: "shown", valid: "None", msg: "—" },
  hsn: { label: "HSN code", key: "hsn_code", type: "Text", required: true, core: true, ph: "6205", ruleField: "Always", ruleVal: "shown", valid: "4, 6 or 8 digits", msg: "HSN must be 4, 6 or 8 digits" },
  barcode: { label: "Barcode number", key: "barcode", type: "Text", required: false, core: true, ph: "8901234560037", ruleField: "Always", ruleVal: "shown", valid: "Valid EAN-13, unique in company", msg: "This barcode is already used" },
  fabric: { label: "Fabric", key: "cf_fabric", type: "Dropdown", required: true, core: false, ph: "Cotton, Linen, Polyester…", ruleField: "Category", ruleVal: "not Accessories", valid: "Must be one of the listed options", msg: "Choose the fabric" },
  season: { label: "Season", key: "cf_season", type: "Dropdown", required: false, core: false, ph: "Summer 2027", ruleField: "Always", ruleVal: "shown", valid: "None", msg: "—" },
  fit: { label: "Fit", key: "cf_fit", type: "Dropdown", required: false, core: false, ph: "Slim / Regular / Relaxed", ruleField: "Category", ruleVal: "Men or Women", valid: "None", msg: "—" },
  gsm: { label: "Fabric weight (GSM)", key: "cf_gsm", type: "Number", required: false, core: false, ph: "160", ruleField: "Fabric", ruleVal: "Cotton", valid: "Between 80 and 400", msg: "GSM must be 80–400" },
};
const SECTIONS = [
  { title: "Basic details", note: "Core fields · cannot be removed", fields: ["name", "category", "brand", "hsn", "barcode"] },
  { title: "Clothing attributes", note: "From Clothing package · editable", fields: ["fabric", "season", "fit", "gsm"] },
];
const PALETTE = [["Aa", "Text"], ["12", "Number"], ["₹", "Currency"], ["▾", "Dropdown"], ["☑", "Checkbox"], ["Dt", "Date"], ["⧉", "Lookup"], ["↥", "Attachment"]];
const STEPS = ["Draft", "Validate", "Preview", "Publish"];

export function FormDesigner() {
  const [sel, setSel] = useState("fabric");
  const cur = FIELDS[sel];

  return (
    <>
      <header className="flex flex-wrap items-center gap-3.5 bg-navy-950 px-5 py-2.5 text-slate-200">
        <Link href="/studio" aria-label="Back to ERP Studio" className="flex h-11 w-11 items-center justify-center rounded-lg bg-navy-900 text-white"><ChevronLeft size={18} aria-hidden="true" /></Link>
        <div className="flex flex-col"><span className="text-xs text-slate-400">ERP Studio / Form designer</span><span className="text-base font-bold text-white">Product form · Clothing</span></div>
        <span className="rounded-full bg-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-100">Draft v4 · Published v3</span>
        <ol aria-label="Publishing steps" className="ml-auto flex flex-wrap gap-1.5 text-[13px]">
          {STEPS.map((s, i) => <li key={s} className={cn("rounded-md px-3 py-1.5", i === 0 ? "bg-navy-800 font-semibold text-white" : "bg-navy-900 text-slate-300")}>{i + 1} {s}</li>)}
        </ol>
        <Button className="border-slate-600 bg-transparent text-white hover:bg-white/10">Preview</Button>
        <Button variant="primary">Validate &amp; publish</Button>
      </header>

      <div className="flex flex-1 flex-wrap gap-4 px-5 py-4">
        <Card as="aside" className="flex max-w-full flex-[1_1_220px] flex-col gap-2.5 self-start p-4">
          <h2 className="text-sm font-semibold">Add a field</h2>
          <p className="text-xs text-muted">Drag onto the form, or click to add at the end.</p>
          {PALETTE.map(([i, n]) => (
            <button key={n} type="button" className="flex min-h-11 cursor-grab items-center gap-2.5 rounded-lg border border-line bg-slate-50 px-3 text-left text-[13px] font-medium">
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-md bg-indigo-100 text-[11px] font-bold text-indigo-800">{i}</span>{n}
            </button>
          ))}
        </Card>

        <section aria-label="Form layout" className="flex min-w-0 flex-[999_1_480px] flex-col gap-3.5">
          <div role="tablist" aria-label="Form tabs" className="flex gap-1 border-b border-line text-sm">
            <button type="button" role="tab" aria-selected className="min-h-11 border-b-2 border-brand-600 px-3.5 font-semibold text-brand-700">General</button>
            <button type="button" role="tab" aria-selected={false} className="min-h-11 px-3.5 text-muted">Variants</button>
            <button type="button" role="tab" aria-selected={false} className="min-h-11 px-3.5 text-muted">Pricing &amp; tax</button>
            <button type="button" className="min-h-11 px-3.5 font-semibold text-brand-700">+ Tab</button>
          </div>
          {SECTIONS.map((s) => (
            <Card key={s.title} className="flex flex-col gap-3 p-4">
              <div className="flex items-center justify-between"><h3 className="text-sm font-semibold">{s.title}</h3><span className="text-xs text-muted">{s.note}</span></div>
              <div className="grid grid-cols-2 gap-2.5">
                {s.fields.map((k) => {
                  const f = FIELDS[k];
                  const on = k === sel;
                  return (
                    <button key={k} type="button" aria-pressed={on} onClick={() => setSel(k)} className={cn("flex flex-col gap-1.5 rounded-lg border-2 px-3 py-2.5 text-left", on ? "border-brand-600 bg-brand-50" : "border-line bg-white")}>
                      <span className="flex justify-between gap-2 text-[13px] font-semibold">
                        <span>{f.label}{f.required ? " *" : ""}</span>
                        <span className={cn("rounded-full px-2 py-px text-[11px] font-semibold", f.core ? "bg-slate-100 text-slate-700" : "bg-violet-100 text-violet-800")}>{f.core ? "Core" : "Custom"}</span>
                      </span>
                      <span className="flex min-h-[34px] items-center rounded-md border border-slate-300 bg-white px-2.5 text-[13px] text-slate-500">{f.ph}</span>
                    </button>
                  );
                })}
              </div>
            </Card>
          ))}
        </section>

        <Card as="aside" className="flex max-w-full flex-[1_1_300px] flex-col gap-3.5 self-start p-[18px]">
          <div>
            <div className="text-xs font-semibold tracking-wide text-muted uppercase">Field properties</div>
            <h2 className="mt-1 text-[17px] font-bold">{cur.label}</h2>
            <span className="text-xs text-muted">Key: {cur.key} · {cur.type}</span>
          </div>
          <Field label="Label"><Input key={sel} defaultValue={cur.label} /></Field>
          <label className="flex min-h-11 items-center justify-between text-[13px] font-semibold">Required<input key={sel + "r"} type="checkbox" defaultChecked={cur.required} disabled={cur.core && cur.required} className="h-5 w-5 accent-brand-600" /></label>
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold">Show this field when</span>
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-line bg-slate-50 p-2.5 text-[13px]">
              <span className="rounded-md bg-indigo-100 px-2 py-0.5 font-semibold text-indigo-800">{cur.ruleField}</span>is<span className="rounded-md border border-slate-300 bg-white px-2 py-0.5">{cur.ruleVal}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold">Validation</span>
            <div className="rounded-lg border border-line p-2.5 text-[13px] text-slate-700">{cur.valid}</div>
            <span className="text-xs text-muted">Error message shown: “{cur.msg}”</span>
          </div>
          <div className="flex gap-2 rounded-lg bg-brand-50 px-3 py-2.5 text-xs leading-relaxed text-navy-800">
            <Info size={16} className="mt-px flex-none" aria-hidden="true" />Publishing creates v4. Products saved earlier keep v3; nothing changes until you publish.
          </div>
          <Button variant="danger" disabled={cur.core}>{cur.core ? "Core field – can’t be removed" : "Remove field"}</Button>
        </Card>
      </div>
    </>
  );
}
