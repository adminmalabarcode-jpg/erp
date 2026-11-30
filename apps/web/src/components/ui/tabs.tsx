"use client";

import { cn } from "@/lib/utils";

export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: { key: T; label: string }[]; value: T; onChange: (k: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 overflow-x-auto border-b border-line text-sm">
      {tabs.map((t) => {
        const on = t.key === value;
        return (
          <button
            key={t.key}
            role="tab"
            type="button"
            aria-selected={on}
            onClick={() => onChange(t.key)}
            className={cn("min-h-11 whitespace-nowrap border-b-2 px-3.5 font-semibold", on ? "border-brand-600 text-brand-700" : "border-transparent text-muted hover:text-ink")}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

/** Pill-style single choice (filters, payment methods…). */
export function Pills<T extends string>({ options, value, onChange, label, accent = "brand" }: { options: { key: T; label: string }[]; value: T; onChange: (k: T) => void; label: string; accent?: "brand" | "plat" }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.key)}
            className={cn(
              "min-h-9 rounded-full border px-3 text-xs font-semibold",
              on ? (accent === "plat" ? "border-plat-600 bg-plat-600 text-white" : "border-brand-600 bg-brand-600 text-white") : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
