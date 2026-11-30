import Link from "next/link";
import { Fragment } from "react";
import { PURCHASE_FLOW, SALES_FLOW } from "@/lib/nav";
import { cn } from "@/lib/utils";

/** Slim document-flow strip: Quotation › Order › … with the current step highlighted. */
export function FlowStrip({ flow, step }: { flow: "sales" | "purchase"; step: number }) {
  const steps = flow === "sales" ? SALES_FLOW : PURCHASE_FLOW;
  return (
    <nav aria-label="Document flow" className="flex flex-wrap items-center gap-1.5 text-xs">
      <span className="mr-1 font-semibold text-muted">Flow</span>
      {steps.map((s, i) => (
        <Fragment key={s.href}>
          <Link
            href={s.href}
            aria-current={i === step ? "step" : undefined}
            className={cn("flex min-h-8 items-center rounded-full border px-3 font-semibold", i === step ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50")}
          >
            {s.label}
          </Link>
          {i < steps.length - 1 ? <span aria-hidden="true" className="text-slate-400">›</span> : null}
        </Fragment>
      ))}
    </nav>
  );
}

/** Larger flow strip for module home pages, with pending counts per step. */
export function HubFlow({ items }: { items: { label: string; href: string | null; pending: string; color: string }[] }) {
  return (
    <nav aria-label="Document flow" className="flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-3 text-[13px]">
      <span className="mr-1.5 font-semibold text-muted">Flow</span>
      {items.map((s, i) => (
        <Fragment key={s.label}>
          <Link href={s.href ?? "#"} className="flex min-h-[38px] items-center gap-2 rounded-full border border-slate-300 bg-white px-3 font-semibold hover:bg-slate-50">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-[11px] text-white">{i + 1}</span>
            {s.label}
            <span className="text-[11px] font-semibold" style={{ color: s.color }}>
              {s.pending}
            </span>
          </Link>
          {i < items.length - 1 ? <span aria-hidden="true" className="text-slate-400">›</span> : null}
        </Fragment>
      ))}
    </nav>
  );
}
