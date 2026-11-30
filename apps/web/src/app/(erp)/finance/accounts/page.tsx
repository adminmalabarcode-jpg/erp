import type { Metadata } from "next";
import { AccountsScreen } from "@/components/screens/accounts-screen";

export const metadata: Metadata = { title: "Chart of accounts" };

export default function AccountsPage() {
  return <AccountsScreen />;
}
