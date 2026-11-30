import type { ReactNode } from "react";
import { statusTone, TONE_CLASS, type Tone } from "@/lib/status";
import { cn } from "@/lib/utils";

export function Badge({ tone = "grey", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", TONE_CLASS[tone], className)}>
      {children}
    </span>
  );
}

/** Badge coloured by document / record status ("Posted", "Pending", …). */
export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={statusTone(status)}>{status}</Badge>;
}
