"use client";

import { useMemo, useState } from "react";
import { FlowStrip } from "@/components/shell/flow-strip";
import { Main } from "@/components/shell/main";
import { PageHeader, type Crumb } from "@/components/shell/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Kpi, KpiGrid } from "@/components/ui/card";
import { Pills } from "@/components/ui/tabs";
import { Table, TD, TH } from "@/components/ui/table";
import { useLiveRows } from "@/lib/live-rows";
import type { FeatureConfig } from "@/lib/types";
import { cn, isNumericCell } from "@/lib/utils";

/**
 * Shared list + detail screen. Shows only this feature's records:
 * KPIs, status filter, table, and a detail panel with the next-step actions.
 */
export function RecordListPage({ config, crumbs, accent = "brand" }: { config: FeatureConfig; crumbs: Crumb[]; accent?: "brand" | "plat" }) {
  const { columns } = config;
  const live = useLiveRows(config.module, config.slug);
  const rows = live.rows ?? config.rows;
  const statusOf = (r: string[]) => r[r.length - 1];
  const statuses = useMemo(() => ["All", ...Array.from(new Set(rows.map(statusOf)))], [rows]);
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(0);

  const visible = rows.map((r, i) => ({ r, i })).filter(({ r }) => filter === "All" || statusOf(r) === filter);
  const current = visible.find((v) => v.i === selected) ?? visible[0];
  const right = columns.map((_, i) => i > 0 && isNumericCell(rows[0]?.[i] ?? ""));

  return (
    <Main>
      <PageHeader
        title={config.title}
        description={config.description}
        iconKey={config.icon}
        crumbs={crumbs}
        accent={accent}
        actions={config.actions.map((a) => (
          <Button key={a.label} href={a.href} variant={a.primary ? "primary" : "outline"}>
            {a.label}
          </Button>
        ))}
      />

      {config.flow ? <FlowStrip flow={config.flow[0]} step={config.flow[1]} /> : null}

      {live.error ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-[13px] text-red-800">{live.error}</p> : null}

      {config.kpis.length && !live.rows ? (
        <KpiGrid>
          {config.kpis.map((k) => (
            <Kpi key={k.label} label={k.label} value={k.value} />
          ))}
        </KpiGrid>
      ) : null}

      <div className="flex flex-wrap items-start gap-4">
        <Card className="min-w-0 flex-[3_1_560px] overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-4 py-3">
            <Pills label="Filter by status" options={statuses.map((s) => ({ key: s, label: s }))} value={filter} onChange={setFilter} accent={accent} />
            <span className="ml-auto text-xs text-muted">
              {visible.length} of {rows.length}
            </span>
          </div>
          <Table>
            <thead>
              <tr>
                {columns.map((c, i) => (
                  <TH key={c} right={right[i]}>
                    {c}
                  </TH>
                ))}
                <TH>Status</TH>
              </tr>
            </thead>
            <tbody>
              {visible.map(({ r, i }) => {
                const on = current?.i === i;
                return (
                  <tr key={`${r[0]}-${i}`} className={on ? (accent === "plat" ? "bg-plat-50" : "bg-brand-50") : undefined}>
                    <TD>
                      <button type="button" aria-pressed={on} onClick={() => setSelected(i)} className={cn("py-1 text-left font-semibold", accent === "plat" ? "text-violet-700" : "text-brand-700")}>
                        {r[0]}
                      </button>
                    </TD>
                    {r.slice(1, -1).map((cell, ci) => (
                      <TD key={ci} right={isNumericCell(cell)}>
                        {cell}
                      </TD>
                    ))}
                    <TD>
                      <StatusBadge status={statusOf(r)} />
                    </TD>
                  </tr>
                );
              })}
            </tbody>
          </Table>
          {visible.length === 0 ? <p className="px-4 py-7 text-center text-[13px] text-muted">{rows.length === 0 ? "Nothing here yet." : "Nothing with this status. Choose another filter."}</p> : null}
        </Card>

        {current ? (
          <Card as="aside" className="flex min-w-0 flex-[2_1_320px] flex-col gap-3 p-[18px]">
            <div className="flex items-start justify-between gap-2.5">
              <div>
                <div className="text-xs font-semibold tracking-wide text-muted uppercase">{config.single}</div>
                <h2 className="mt-0.5 text-lg font-bold">{current.r[0]}</h2>
              </div>
              <StatusBadge status={statusOf(current.r)} />
            </div>
            <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-x-3 gap-y-2 text-[13px]">
              {columns.slice(1).map((c, ci) => (
                <div key={c} className="contents">
                  <dt className="text-muted">{c}</dt>
                  <dd className="font-semibold">{current.r[ci + 1]}</dd>
                </div>
              ))}
              {(live.rows ? [] : config.extra).map((x) => (
                <div key={x.label} className="contents">
                  <dt className="text-muted">{x.label}</dt>
                  <dd className="font-semibold">{x.value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-col gap-2 border-t border-slate-100 pt-2">
              {config.rowActions.map((a, i) => (
                <Button key={a.label} href={a.href} variant={i === 0 ? "primary" : "outline"} className={accent === "plat" && i === 0 ? "border-plat-600 bg-plat-600 hover:bg-violet-700" : undefined}>
                  {a.label}
                </Button>
              ))}
            </div>
            <p className="text-xs leading-relaxed text-muted">{config.note}</p>
          </Card>
        ) : null}
      </div>
    </Main>
  );
}
