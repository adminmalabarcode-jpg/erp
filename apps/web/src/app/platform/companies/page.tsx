import type { Metadata } from "next";
import { CompaniesScreen } from "@/components/screens/platform-companies";

export const metadata: Metadata = { title: "Companies & licences" };

export default function CompaniesPage() {
  return <CompaniesScreen />;
}
