import type { Metadata } from "next";
import { StockScreen } from "@/components/screens/stock-screen";

export const metadata: Metadata = { title: "Stock on hand" };

export default function StockPage() {
  return <StockScreen />;
}
