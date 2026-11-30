import type { Metadata } from "next";
import { BillingScreen } from "@/components/screens/platform-billing";

export const metadata: Metadata = { title: "Subscriptions & billing" };

export default function BillingPage() {
  return <BillingScreen />;
}
