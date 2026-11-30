import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecordListPage } from "@/components/records/record-list-page";
import { FEATURES } from "@/lib/features";

type Params = { params: Promise<{ feature: string }> };

// Static export: only the screens listed below exist.
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.values(FEATURES)
    .filter((f) => f.module === "platform")
    .map((f) => ({ feature: f.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { feature } = await params;
  return { title: FEATURES[`/platform/${feature}`]?.title ?? "Not found" };
}

export default async function PlatformFeaturePage({ params }: Params) {
  const { feature } = await params;
  const config = FEATURES[`/platform/${feature}`];
  if (!config) notFound();
  return <RecordListPage accent="plat" config={config} crumbs={[{ label: "Platform", href: "/platform/companies" }, { label: config.title }]} />;
}
