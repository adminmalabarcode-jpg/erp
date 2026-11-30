import type { Metadata } from "next";
import { ItemImport } from "@/components/screens/item-import";

export const metadata: Metadata = { title: "Import items" };

export default function ItemImportPage() {
  return <ItemImport />;
}
