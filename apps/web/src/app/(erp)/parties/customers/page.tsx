import type { Metadata } from "next";
import { PartiesScreen } from "@/components/screens/parties-screen";

export const metadata: Metadata = { title: "Customers" };

export default function CustomersPage() {
  return <PartiesScreen initial="customers" />;
}
