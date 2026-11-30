import type { Metadata } from "next";
import { LedgerScreen } from "@/components/screens/ledger-screen";

export const metadata: Metadata = { title: "Ledgers & trial balance" };

export default function LedgersPage() {
  return <LedgerScreen />;
}
