import type { Metadata } from "next";
import { ItemForm } from "@/components/screens/item-form";

export const metadata: Metadata = { title: "New item" };

export default function NewItemPage() {
  return <ItemForm />;
}
