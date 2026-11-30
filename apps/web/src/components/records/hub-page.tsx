import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { HubFlow } from "@/components/shell/flow-strip";
import { Main } from "@/components/shell/main";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { icon } from "@/lib/icons";
import type { HubConfig } from "@/lib/types";

/** Module home: big module icon, optional flow strip, and one box per feature. */
export function HubPage({ hub }: { hub: HubConfig }) {
  return (
    <Main className="gap-6">
      <PageHeader
        large
        title={hub.title}
        description={hub.description}
        iconKey={hub.icon}
        crumbs={[{ label: "Home", href: "/" }, { label: hub.title }]}
        actions={hub.quick.map((q) => (
          <Button key={q.label} href={q.href} variant={q.primary ? "primary" : "outline"}>
            {q.label}
          </Button>
        ))}
      />
      {hub.flow.length ? <HubFlow items={hub.flow} /> : null}
      <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))" }}>
        {hub.tiles.map((t) => {
          const Icon = icon(t.icon);
          return (
            <Link key={t.name} href={t.href ?? "#"} className="group flex min-h-[170px] flex-col gap-3 rounded-2xl border border-line bg-white p-5 transition-shadow hover:shadow-md">
              <span className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Icon size={24} aria-hidden="true" />
                </span>
                <ArrowUpRight size={18} className="text-slate-400 group-hover:text-brand-600" aria-hidden="true" />
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-base font-bold">{t.name}</span>
                <span className="text-[13px] leading-snug text-muted">{t.description}</span>
              </span>
              <Badge tone={t.tone} className="mt-auto self-start">
                {t.badge}
              </Badge>
            </Link>
          );
        })}
      </div>
    </Main>
  );
}
