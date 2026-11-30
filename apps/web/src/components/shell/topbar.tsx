import { Bell, ChevronDown } from "lucide-react";
import { SearchBox } from "@/components/ui/form";

/** Top bar: tenant / company / branch switcher, global search, notifications, user (plan §14.2). */
export function Topbar({ context = ["ABC Clothing Pvt Ltd", "Kochi Branch"], initials = "AR", platform = false }: { context?: string[]; initials?: string; platform?: boolean }) {
  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-line bg-white px-7 py-3">
      <button type="button" className="flex min-h-10 items-center gap-2 rounded-lg border border-line bg-white px-3 text-[13px]">
        <span className="font-semibold">{context[0]}</span>
        {context[1] ? (
          <>
            <span className="text-slate-500">›</span>
            <span>{context[1]}</span>
          </>
        ) : null}
        <ChevronDown size={14} className="text-muted" aria-hidden="true" />
      </button>
      <SearchBox placeholder={platform ? "Search company, owner email, licence key…" : "Search products, invoices, customers…"} className="flex-[1_1_280px]" />
      <button type="button" aria-label="Notifications, 4 unread" className="relative flex h-11 w-11 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100">
        <Bell size={20} aria-hidden="true" />
        <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-red-600" />
      </button>
      <div className={platform ? "flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-[13px] font-semibold text-violet-900" : "flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-[13px] font-semibold text-navy-800"}>
        {initials}
      </div>
    </header>
  );
}
