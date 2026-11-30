"use client";

import { num, useApi, type ApiBalance, type ApiItem, type ApiPage } from "./api";
import { inr } from "./utils";

/**
 * List screens that already read from the API. Each entry maps API records to the screen's columns
 * (the last value is the status). Screens not listed here keep their sample rows.
 */
const SOURCES: Record<string, { paths: string[]; rows: (data: unknown[]) => string[][] }> = {
  "inventory/items": {
    paths: ["/items?limit=200", "/inventory/balances"],
    rows: ([items, balances]) => {
      const stock = new Map<string, number>();
      (balances as ApiBalance[]).forEach((b) => stock.set(b.item, (stock.get(b.item) ?? 0) + num(b.on_hand)));
      return (items as ApiPage<ApiItem>).items.map((i) => [
        i.name, i.code, i.category ?? "—", String(i.variants.length), String(stock.get(i.name) ?? 0), inr(num(i.mrp)), i.status === "active" ? "Active" : "Draft",
      ]);
    },
  },
};

/** Live rows for a list screen, or null to keep showing its sample rows. */
export function useLiveRows(module: string, slug: string): { rows: string[][] | null; error: string | null } {
  const source = SOURCES[`${module}/${slug}`];
  const a = useApi<unknown>(source?.paths[0] ?? null);
  const b = useApi<unknown>(source?.paths[1] ?? null);
  const error = a.error?.message ?? b.error?.message ?? null;
  if (!source || a.data === null || (source.paths[1] && b.data === null)) return { rows: null, error };
  return { rows: source.rows([a.data, b.data]), error };
}
