import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HubPage } from "@/components/records/hub-page";
import { HUBS } from "@/lib/hubs";

type Params = { params: Promise<{ module: string }> };

// Static export: only the screens listed below exist.
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(HUBS).map((module) => ({ module }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { module } = await params;
  return { title: HUBS[module]?.title ?? "Not found" };
}

export default async function ModuleHome({ params }: Params) {
  const { module } = await params;
  const hub = HUBS[module];
  if (!hub) notFound();
  return <HubPage hub={hub} />;
}
