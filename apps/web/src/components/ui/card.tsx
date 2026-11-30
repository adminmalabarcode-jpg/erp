import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({ children, className, as: Tag = "section" }: { children: ReactNode; className?: string; as?: "section" | "div" | "aside" }) {
  return <Tag className={cn("rounded-xl border border-line bg-white", className)}>{children}</Tag>;
}

export function CardHeader({ title, right, className }: { title: ReactNode; right?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-2 px-5 pt-4 pb-3", className)}>
      <h2 className="text-base font-semibold">{title}</h2>
      {right}
    </div>
  );
}

export function Kpi({ label, value, note, noteClass }: { label: string; value: ReactNode; note?: string; noteClass?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-line bg-white px-4 py-3.5">
      <span className="text-[13px] font-medium text-muted">{label}</span>
      <span className="text-xl font-bold tracking-tight">{value}</span>
      {note ? <span className={cn("text-xs font-semibold text-muted", noteClass)}>{note}</span> : null}
    </div>
  );
}

export function KpiGrid({ children, min = 180 }: { children: ReactNode; min?: number }) {
  return (
    <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${min}px, 1fr))` }}>
      {children}
    </div>
  );
}
