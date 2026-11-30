/** Left sidebar: one entry per module. Sub-features live on each module's home page as boxes. */
export type NavItem = { key: string; label: string; href: string; icon: string };

export const ERP_NAV: NavItem[] = [
  { key: "dashboard", label: "Dashboard", href: "/", icon: "dashboard" },
  { key: "sales", label: "Sales", href: "/sales", icon: "cart" },
  { key: "purchase", label: "Purchase", href: "/purchase", icon: "truck" },
  { key: "inventory", label: "Inventory", href: "/inventory", icon: "box" },
  { key: "parties", label: "Customers & suppliers", href: "/parties", icon: "users" },
  { key: "finance", label: "Finance", href: "/finance", icon: "rupee" },
  { key: "reports", label: "Reports", href: "/reports", icon: "bars" },
  { key: "studio", label: "ERP Studio", href: "/studio", icon: "studio" },
];

export const PLATFORM_NAV: NavItem[] = [
  { key: "companies", label: "Companies & licences", href: "/platform/companies", icon: "building" },
  { key: "billing", label: "Subscriptions & billing", href: "/platform/billing", icon: "card" },
  { key: "plans", label: "Plans & pricing", href: "/platform/plans", icon: "tag" },
  { key: "packages", label: "Industry packages", href: "/platform/packages", icon: "box" },
  { key: "support", label: "Support access", href: "/platform/support", icon: "shield" },
  { key: "health", label: "Platform health", href: "/platform/health", icon: "pulse" },
];

/** Which module a path belongs to, for highlighting the sidebar. */
export function activeKey(pathname: string, items: NavItem[]): string {
  const hit = [...items]
    .filter((i) => i.href !== "/")
    .sort((a, b) => b.href.length - a.href.length)
    .find((i) => pathname === i.href || pathname.startsWith(i.href + "/"));
  return hit ? hit.key : items[0].key;
}

export const SALES_FLOW = [
  { label: "Quotation", href: "/sales/quotations" },
  { label: "Order", href: "/sales/orders" },
  { label: "Delivery", href: "/sales/deliveries" },
  { label: "Invoice", href: "/sales/invoices" },
  { label: "Receipt", href: "/sales/receipts" },
  { label: "Return", href: "/sales/returns" },
];

export const PURCHASE_FLOW = [
  { label: "Request", href: "/purchase/requests" },
  { label: "PO", href: "/purchase/orders" },
  { label: "GRN", href: "/purchase/grn" },
  { label: "Bill", href: "/purchase/bills" },
  { label: "Payment", href: "/purchase/payments" },
  { label: "Return", href: "/purchase/returns" },
];
