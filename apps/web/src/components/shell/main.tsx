import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Page body container used by every screen. */
export function Main({ children, narrow = false, className }: { children: ReactNode; narrow?: boolean; className?: string }) {
  return <main className={cn("mx-0 flex w-full flex-col gap-4 px-7 pt-6 pb-10", narrow ? "max-w-[1180px]" : "max-w-[1280px]", className)}>{children}</main>;
}

export function SampleNote({ children = "Figures shown are sample data until the API is connected." }: { children?: ReactNode }) {
  return <p className="text-xs text-slate-500">{children}</p>;
}
