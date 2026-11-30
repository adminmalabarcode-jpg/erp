import type { ReactNode } from "react";
import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";
import { PLATFORM_NAV } from "@/lib/nav";

/** SaaS operator console (plan §3.3) – separate shell and colour so it is never confused with a tenant's app. */
export default function PlatformLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-wrap bg-[#f6f5fa]">
      <Sidebar
        items={PLATFORM_NAV}
        variant="platform"
        footer={
          <div className="rounded-xl bg-plat-900 px-3 py-3 text-xs leading-relaxed text-violet-200">
            Signed in as <strong className="text-white">SaaS Super Admin</strong>
            <br />
            Every action here is audited.
          </div>
        }
      />
      <div className="flex min-w-0 flex-[999_1_560px] flex-col">
        <Topbar context={["Platform console", "All companies"]} initials="SA" platform />
        {children}
      </div>
    </div>
  );
}
