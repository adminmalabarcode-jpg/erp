import type { ReactNode, ThHTMLAttributes, TdHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/** Horizontally scrollable table wrapper (plan §14.4: tables must work on small screens). */
export function Table({ children, minWidth = 640 }: { children: ReactNode; minWidth?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[13px]" style={{ minWidth }}>
        {children}
      </table>
    </div>
  );
}

export function TH({ className, right, ...rest }: ThHTMLAttributes<HTMLTableCellElement> & { right?: boolean }) {
  return <th className={cn("bg-slate-50 px-3.5 py-2.5 text-left font-semibold text-muted first:pl-5 last:pr-5", right && "text-right", className)} {...rest} />;
}

export function TD({ className, right, ...rest }: TdHTMLAttributes<HTMLTableCellElement> & { right?: boolean }) {
  return <td className={cn("border-t border-slate-100 px-3.5 py-3 first:pl-5 last:pr-5", right && "text-right tabular-nums", className)} {...rest} />;
}
