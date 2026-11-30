import type { Tone } from "./status";

export type Kpi = { label: string; value: string };
export type LabelValue = { label: string; value: string };
export type Action = { label: string; href: string | null; primary?: boolean };

/** A list-and-detail feature screen (quotations, GRNs, units, roles…). */
export type FeatureConfig = {
  module: string;
  slug: string;
  title: string;
  /** Name of one record, e.g. "Quotation". */
  single: string;
  description: string;
  icon: string;
  /** Column headings. The last value of every row is its status. */
  columns: string[];
  rows: string[][];
  kpis: Kpi[];
  /** Extra fields shown in the detail panel for every record. */
  extra: LabelValue[];
  actions: Action[];
  rowActions: Action[];
  /** Which document flow this screen sits in, and its step index. */
  flow: ["sales" | "purchase", number] | null;
  note: string;
};

export type HubTile = {
  name: string;
  description: string;
  badge: string;
  tone: Tone;
  icon: string;
  href: string | null;
};

export type HubConfig = {
  title: string;
  description: string;
  icon: string;
  quick: Action[];
  flow: { label: string; href: string | null; pending: string; color: string }[];
  tiles: HubTile[];
};
