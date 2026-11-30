"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { icon } from "@/lib/icons";
import { activeKey, type NavItem } from "@/lib/nav";
import { cn } from "@/lib/utils";

type Variant = "erp" | "platform";

const THEME: Record<Variant, { bg: string; logo: string; on: string; iconOn: string; iconOff: string; text: string; brand: string; sub: string }> = {
  erp: { bg: "bg-navy-950", logo: "bg-brand-600", on: "bg-navy-800 text-white font-semibold", iconOn: "bg-brand-600", iconOff: "bg-navy-900", text: "text-slate-300", brand: "Universal ERP", sub: "Clothing package" },
  platform: { bg: "bg-plat-950", logo: "bg-plat-600", on: "bg-plat-800 text-white font-semibold", iconOn: "bg-plat-600", iconOff: "bg-plat-900", text: "text-violet-200", brand: "Platform console", sub: "Universal ERP SaaS" },
};

/** Left sidebar: modules only, each with a large icon. Wraps above the content on narrow screens. */
export function Sidebar({ items, variant = "erp", footer }: { items: NavItem[]; variant?: Variant; footer?: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const current = activeKey(pathname, items);
  const t = THEME[variant];
  return (
    <nav aria-label="Main" className={cn("flex max-w-full flex-[1_0_248px] flex-col gap-1 px-3 py-5", t.bg)}>
      <div className="flex items-center gap-2.5 px-2.5 pb-4">
        <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg text-[15px] font-bold text-white", t.logo)}>U</div>
        <div className="flex flex-col">
          <span className="text-[15px] font-semibold text-white">{t.brand}</span>
          <span className="text-xs text-slate-400">{t.sub}</span>
        </div>
      </div>
      {items.map((item) => {
        const on = item.key === current;
        const Icon = icon(item.icon);
        return (
          <Link
            key={item.key}
            href={item.href}
            aria-current={on ? "page" : undefined}
            className={cn("flex min-h-[52px] items-center gap-3 rounded-xl px-2.5 text-sm", on ? t.on : cn(t.text, "font-medium hover:bg-white/5"))}
          >
            <span className={cn("flex h-9 w-9 flex-none items-center justify-center rounded-lg", on ? t.iconOn : t.iconOff)}>
              <Icon size={20} aria-hidden="true" />
            </span>
            {item.label}
          </Link>
        );
      })}
      {footer ? <div className="mt-auto pt-4">{footer}</div> : null}
    </nav>
  );
}
