import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { icon } from "@/lib/icons";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; href?: string };

/** Page title with module icon, breadcrumb and primary actions (plan §14.2). */
export function PageHeader({ title, description, iconKey, crumbs, actions, large = false, accent = "brand" }: { title: string; description?: string; iconKey?: string; crumbs: Crumb[]; actions?: ReactNode; large?: boolean; accent?: "brand" | "plat" }) {
  const Icon = iconKey ? icon(iconKey) : null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        {Icon ? (
          <span className={cn("flex flex-none items-center justify-center text-white", accent === "plat" ? "bg-plat-600" : "bg-brand-600", large ? "h-16 w-16 rounded-2xl" : "h-[52px] w-[52px] rounded-[14px]")}>
            <Icon size={large ? 32 : 26} strokeWidth={1.9} aria-hidden="true" />
          </span>
        ) : null}
        <div>
          <nav aria-label="Breadcrumb" className="text-xs text-muted">
            {crumbs.map((c, i) => (
              <Fragment key={c.label}>
                {i > 0 ? " / " : null}
                {c.href ? (
                  <Link href={c.href} className="text-brand-700 hover:underline">
                    {c.label}
                  </Link>
                ) : (
                  c.label
                )}
              </Fragment>
            ))}
          </nav>
          <h1 className={cn("mt-0.5 font-bold", large ? "text-[26px]" : "text-2xl")}>{title}</h1>
          {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
