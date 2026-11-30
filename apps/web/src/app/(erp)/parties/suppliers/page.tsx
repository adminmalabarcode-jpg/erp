import type { Metadata } from "next";
import { PartiesScreen } from "@/components/screens/parties-screen";

export const metadata: Metadata = { title: "Suppliers" };

export default function SuppliersPage() {
  return <PartiesScreen initial="suppliers" />;
}
