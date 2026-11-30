import type { Metadata } from "next";
import { FormDesigner } from "@/components/screens/form-designer";

export const metadata: Metadata = { title: "Form designer" };

export default function FormDesignerPage() {
  return <FormDesigner />;
}
