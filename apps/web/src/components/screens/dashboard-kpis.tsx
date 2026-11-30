"use client";

import { Kpi, KpiGrid } from "@/components/ui/card";
import { num, useApi } from "@/lib/api";

type Summary = { sales_today: string; cash_and_bank: string; receivables: string; payables: string; stock_value: string; pending_approvals: number };
type SampleKpi = { label: string; value: string; note?: string; cls?: string };

const rupees = (v: string) => "₹" + num(v).toLocaleString("en-IN", { maximumFractionDigits: 0 });

/** Top-of-dashboard figures: live from /dashboard/summary when signed in, otherwise the sample figures. */
export function DashboardKpis({ sample }: { sample: SampleKpi[] }) {
  const { data, error } = useApi<Summary>("/dashboard/summary");
  const kpis: SampleKpi[] = data
    ? [
        { label: "Sales today", value: rupees(data.sales_today), note: "Posted invoices" },
        { label: "Cash & bank", value: rupees(data.cash_and_bank) },
        { label: "Receivables", value: rupees(data.receivables) },
        { label: "Payables", value: rupees(data.payables), note: "Incl. goods received, not yet billed" },
        { label: "Stock value", value: rupees(data.stock_value), note: "At average cost" },
        { label: "Waiting for approval", value: String(data.pending_approvals), note: data.pending_approvals ? "Invoices on hold" : "Nothing on hold", cls: data.pending_approvals ? "text-amber-700" : undefined },
      ]
    : sample;
  return (
    <>
      {error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-[13px] text-red-800">{error.message}</p> : null}
      <KpiGrid min={190}>
        {kpis.map((k) => (
          <Kpi key={k.label} label={k.label} value={k.value} note={k.note} noteClass={k.cls} />
        ))}
      </KpiGrid>
    </>
  );
}
