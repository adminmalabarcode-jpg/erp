import type { Metadata } from "next";
import { BusinessSetup } from "@/components/screens/business-setup";

export const metadata: Metadata = { title: "Business setup" };

export default function BusinessSetupPage() {
  return <BusinessSetup />;
}
