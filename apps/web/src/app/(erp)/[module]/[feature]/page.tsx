import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecordListPage } from "@/components/records/record-list-page";
import { FEATURES } from "@/lib/features";
import { HUBS } from "@/lib/hubs";

type Params = { params: Promise<{ module: string; feature: string }> };

// Static export: only the screens listed below exist.
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.values(FEATURES)
    .filter((f) => f.module !== "platform")
    .map((f) => ({ module: f.module, feature: f.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { module, feature } = await params;
  return { title: FEATURES[`/${module}/${feature}`]?.title ?? "Not found" };
}

export default async function FeaturePage({ params }: Params) {
  const { module, feature } = await params;
  const config = FEATURES[`/${module}/${feature}`];
  if (!config || config.module === "platform") notFound();
  return (
    <RecordListPage
      config={config}
      crumbs={[{ label: "Home", href: "/" }, { label: HUBS[module]?.title ?? module, href: `/${module}` }, { label: config.title }]}
    />
  );
}
