import type { ReactNode } from "react";
import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";
import { ERP_NAV } from "@/lib/nav";

/** Tenant-side application shell: module sidebar + top bar + page. */
export default function ErpLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-wrap bg-canvas">
      <Sidebar
        items={ERP_NAV}
        footer={
          <div className="rounded-xl bg-navy-900 px-3 py-3 text-xs leading-relaxed text-slate-300">
            <div className="text-[13px] font-semibold text-white">Business plan · Active</div>
            Renews 31 Mar 2027 · 8 of 15 users
          </div>
        }
      />
      <div className="flex min-w-0 flex-[999_1_560px] flex-col">
        <Topbar />
        {children}
      </div>
    </div>
  );
}
