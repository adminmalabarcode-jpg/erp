// Module home pages: one box per feature (generated from the Design canvas).
import type { HubConfig } from './types';

export const HUBS: Record<string, HubConfig> = {
  "sales": {
    "title": "Sales",
    "description": "Everything you sell, from quotation to payment. Open one area below.",
    "icon": "cart",
    "quick": [
      {
        "label": "Open POS",
        "href": "/sales/pos",
        "primary": false
      },
      {
        "label": "+ New invoice",
        "href": "/sales/invoices/new",
        "primary": true
      }
    ],
    "flow": [
      {
        "label": "Quotation",
        "href": "/sales/quotations",
        "pending": "3 open",
        "color": "#475569"
      },
      {
        "label": "Order",
        "href": "/sales/orders",
        "pending": "6 to deliver",
        "color": "#B45309"
      },
      {
        "label": "Delivery",
        "href": "/sales/deliveries",
        "pending": "3 to invoice",
        "color": "#B45309"
      },
      {
        "label": "Invoice",
        "href": "/sales/invoices",
        "pending": "9 unpaid",
        "color": "#B91C1C"
      },
      {
        "label": "Receipt",
        "href": "/sales/receipts",
        "pending": "2 to allocate",
        "color": "#475569"
      },
      {
        "label": "Return",
        "href": "/sales/returns",
        "pending": "2 to inspect",
        "color": "#475569"
      }
    ],
    "tiles": [
      {
        "name": "POS billing",
        "description": "Counter billing with barcode scan, cash, UPI and card",
        "badge": "Counter 2 open",
        "tone": "green",
        "icon": "cart",
        "href": "/sales/pos"
      },
      {
        "name": "Quotations",
        "description": "Price offers for bulk and institutional buyers",
        "badge": "4 open",
        "tone": "blue",
        "icon": "doc",
        "href": "/sales/quotations"
      },
      {
        "name": "Sales orders",
        "description": "Confirmed orders with stock reserved",
        "badge": "6 to deliver",
        "tone": "amber",
        "icon": "list",
        "href": "/sales/orders"
      },
      {
        "name": "Delivery notes",
        "description": "Goods leaving the warehouse, full or partial",
        "badge": "3 to invoice",
        "tone": "amber",
        "icon": "truck",
        "href": "/sales/deliveries"
      },
      {
        "name": "Sales invoices",
        "description": "Tax invoices with GST, credit check and posting",
        "badge": "9 unpaid",
        "tone": "red",
        "icon": "doc",
        "href": "/sales/invoices"
      },
      {
        "name": "Customer receipts",
        "description": "Money received and matched to invoices",
        "badge": "2 to allocate",
        "tone": "blue",
        "icon": "cash",
        "href": "/sales/receipts"
      },
      {
        "name": "Returns & credit notes",
        "description": "Goods back from customers, refunds and credit notes",
        "badge": "2 to inspect",
        "tone": "amber",
        "icon": "back",
        "href": "/sales/returns"
      },
      {
        "name": "Discounts & schemes",
        "description": "Discount limits, offers and approval rules",
        "badge": "3 active",
        "tone": "grey",
        "icon": "tag",
        "href": "/sales/schemes"
      }
    ]
  },
  "purchase": {
    "title": "Purchase",
    "description": "Buying from suppliers – request, order, receive, bill, pay and return.",
    "icon": "truck",
    "quick": [
      {
        "label": "+ Purchase order",
        "href": "/purchase/orders",
        "primary": false
      },
      {
        "label": "+ Goods receipt",
        "href": "/purchase/grn",
        "primary": true
      }
    ],
    "flow": [
      {
        "label": "Request",
        "href": "/purchase/requests",
        "pending": "2 to approve",
        "color": "#B45309"
      },
      {
        "label": "PO",
        "href": "/purchase/orders",
        "pending": "5 open",
        "color": "#475569"
      },
      {
        "label": "GRN",
        "href": "/purchase/grn",
        "pending": "1 to post",
        "color": "#B45309"
      },
      {
        "label": "Bill",
        "href": "/purchase/bills",
        "pending": "₹62,400 due",
        "color": "#B91C1C"
      },
      {
        "label": "Payment",
        "href": "/purchase/payments",
        "pending": "1 scheduled",
        "color": "#475569"
      },
      {
        "label": "Return",
        "href": "/purchase/returns",
        "pending": "2 open",
        "color": "#475569"
      }
    ],
    "tiles": [
      {
        "name": "Purchase requests",
        "description": "Branches or reorder rules ask for stock",
        "badge": "3 to approve",
        "tone": "amber",
        "icon": "hand",
        "href": "/purchase/requests"
      },
      {
        "name": "Purchase orders",
        "description": "Orders sent to suppliers with size/colour quantities",
        "badge": "5 open",
        "tone": "blue",
        "icon": "doc",
        "href": "/purchase/orders"
      },
      {
        "name": "Goods receipt (GRN)",
        "description": "Receive against a PO, record short and rejected pieces",
        "badge": "4 to bill",
        "tone": "amber",
        "icon": "box",
        "href": "/purchase/grn"
      },
      {
        "name": "Purchase bills",
        "description": "Supplier invoices matched to PO and GRN",
        "badge": "₹2.7L due",
        "tone": "red",
        "icon": "doc",
        "href": "/purchase/bills"
      },
      {
        "name": "Supplier payments",
        "description": "Pay one or many bills, by bank or cash",
        "badge": "1 to allocate",
        "tone": "blue",
        "icon": "cash",
        "href": "/purchase/payments"
      },
      {
        "name": "Purchase returns & debit notes",
        "description": "Send goods back and reduce what you owe",
        "badge": "2 open",
        "tone": "amber",
        "icon": "back",
        "href": "/purchase/returns"
      },
      {
        "name": "Landed cost",
        "description": "Spread freight and duty over received items",
        "badge": "Optional",
        "tone": "grey",
        "icon": "calc",
        "href": "/purchase/landed-cost"
      }
    ]
  },
  "inventory": {
    "title": "Inventory",
    "description": "Items, units, variants and stock in every warehouse.",
    "icon": "box",
    "quick": [
      {
        "label": "Import items",
        "href": "/inventory/items/import",
        "primary": false
      },
      {
        "label": "+ New item",
        "href": "/inventory/items/new",
        "primary": true
      }
    ],
    "flow": [],
    "tiles": [
      {
        "name": "Items",
        "description": "Create and edit items with units, variants, prices and accounts",
        "badge": "412 items · 4,812 SKUs",
        "tone": "grey",
        "icon": "tag",
        "href": "/inventory/items"
      },
      {
        "name": "Stock on hand",
        "description": "Live stock by item, size, colour and warehouse",
        "badge": "12 low stock",
        "tone": "red",
        "icon": "box",
        "href": "/inventory/stock"
      },
      {
        "name": "Units of measure",
        "description": "Pcs, Box, Dozen, Carton, Metre and their conversions",
        "badge": "6 units",
        "tone": "grey",
        "icon": "ruler",
        "href": "/inventory/units"
      },
      {
        "name": "Categories & brands",
        "description": "Men, Women, Kids, Uniforms… and brand list",
        "badge": "18 categories",
        "tone": "grey",
        "icon": "layers",
        "href": "/inventory/categories"
      },
      {
        "name": "Sizes, colours & attributes",
        "description": "Size sets, colour list, fabric, season",
        "badge": "4 attributes",
        "tone": "grey",
        "icon": "grid",
        "href": "/inventory/attributes"
      },
      {
        "name": "Price lists",
        "description": "Retail, wholesale, distributor and customer prices",
        "badge": "4 lists",
        "tone": "blue",
        "icon": "rupee",
        "href": "/inventory/price-lists"
      },
      {
        "name": "Stock transfers",
        "description": "Move selected sizes and colours between locations",
        "badge": "2 in transit",
        "tone": "amber",
        "icon": "swap",
        "href": "/inventory/transfers"
      },
      {
        "name": "Stock adjustments",
        "description": "Damaged, lost or found stock with approval",
        "badge": "1 to approve",
        "tone": "amber",
        "icon": "edit",
        "href": "/inventory/adjustments"
      },
      {
        "name": "Stock count",
        "description": "Physical count and variance review",
        "badge": "Next: 15 Dec",
        "tone": "blue",
        "icon": "check",
        "href": "/inventory/counts"
      },
      {
        "name": "Warehouses & bins",
        "description": "Main Warehouse, Kochi Store and bin locations",
        "badge": "2 warehouses",
        "tone": "grey",
        "icon": "home",
        "href": "/inventory/warehouses"
      }
    ]
  },
  "parties": {
    "title": "Customers & suppliers",
    "description": "Everyone you sell to and buy from, with their balances.",
    "icon": "users",
    "quick": [
      {
        "label": "+ Supplier",
        "href": "/parties/suppliers",
        "primary": false
      },
      {
        "label": "+ Customer",
        "href": "/parties/customers",
        "primary": true
      }
    ],
    "flow": [],
    "tiles": [
      {
        "name": "Customers",
        "description": "Profiles, credit limits, ledgers and outstanding",
        "badge": "126 customers",
        "tone": "grey",
        "icon": "user",
        "href": "/parties/customers"
      },
      {
        "name": "Suppliers",
        "description": "Profiles, payment terms, bills and payments",
        "badge": "38 suppliers",
        "tone": "grey",
        "icon": "truck",
        "href": "/parties/suppliers"
      },
      {
        "name": "Customer groups & credit terms",
        "description": "Wholesale, retail, institution · Net 15 / 30 / 45",
        "badge": "5 groups",
        "tone": "grey",
        "icon": "layers",
        "href": "/parties/groups"
      },
      {
        "name": "Ageing & overdue",
        "description": "Who owes what, and for how long",
        "badge": "₹74,000 overdue",
        "tone": "red",
        "icon": "clock",
        "href": "/parties/ageing"
      },
      {
        "name": "Statements",
        "description": "Send account statements by email or WhatsApp",
        "badge": "Month-end due",
        "tone": "blue",
        "icon": "doc",
        "href": "/parties/statements"
      },
      {
        "name": "Import parties",
        "description": "Bring customers and suppliers from Excel with a check before saving",
        "badge": "Template ready",
        "tone": "grey",
        "icon": "up",
        "href": "/parties/import"
      }
    ]
  },
  "finance": {
    "title": "Finance",
    "description": "Accounts, ledgers, bank, tax and month-end – all in one place.",
    "icon": "rupee",
    "quick": [
      {
        "label": "Trial balance",
        "href": "/finance/ledgers",
        "primary": false
      },
      {
        "label": "+ Journal entry",
        "href": "/finance/journals",
        "primary": true
      }
    ],
    "flow": [],
    "tiles": [
      {
        "name": "Chart of accounts",
        "description": "All account groups and ledgers with live balances",
        "badge": "64 ledgers",
        "tone": "grey",
        "icon": "tree",
        "href": "/finance/accounts"
      },
      {
        "name": "Ledgers",
        "description": "Open any ledger and see every voucher behind it",
        "badge": "Bank – HDFC ₹6.12L",
        "tone": "grey",
        "icon": "book",
        "href": "/finance/ledgers"
      },
      {
        "name": "Journal entries",
        "description": "Manual adjustments with approval and reversal",
        "badge": "1 draft",
        "tone": "blue",
        "icon": "pen",
        "href": "/finance/journals"
      },
      {
        "name": "Cash & bank",
        "description": "Cash in hand and bank accounts",
        "badge": "₹9,42,800",
        "tone": "green",
        "icon": "bank",
        "href": "/finance/cash-bank"
      },
      {
        "name": "Receipts & payments",
        "description": "Money in and out, matched to invoices and bills",
        "badge": "3 to allocate",
        "tone": "amber",
        "icon": "cash",
        "href": "/finance/receipts-payments"
      },
      {
        "name": "Bank reconciliation",
        "description": "Match the bank statement with your books",
        "badge": "3 unmatched",
        "tone": "amber",
        "icon": "link",
        "href": "/finance/bank-reconciliation"
      },
      {
        "name": "Expenses",
        "description": "Rent, salaries, electricity and other costs",
        "badge": "₹17.9L this year",
        "tone": "grey",
        "icon": "receipt",
        "href": "/finance/expenses"
      },
      {
        "name": "Trial balance & checks",
        "description": "Debits equal credits; sub-ledgers match control accounts",
        "badge": "Balanced",
        "tone": "green",
        "icon": "scale",
        "href": "/finance/ledgers"
      },
      {
        "name": "Profit & loss · Balance sheet",
        "description": "Financial statements for any period",
        "badge": "Net profit ₹8.2L",
        "tone": "green",
        "icon": "chart",
        "href": "/finance/statements"
      },
      {
        "name": "GST & tax",
        "description": "Tax rates, HSN, GSTR-1 and GSTR-3B",
        "badge": "Nov return due 20 Dec",
        "tone": "amber",
        "icon": "tax",
        "href": "/finance/gst"
      },
      {
        "name": "Period close",
        "description": "Close a month after checks; reopen needs approval",
        "badge": "Nov 2026 open",
        "tone": "blue",
        "icon": "lock",
        "href": "/finance/period-close"
      },
      {
        "name": "Fixed assets",
        "description": "Asset register and monthly depreciation",
        "badge": "6 assets",
        "tone": "grey",
        "icon": "asset",
        "href": "/finance/assets"
      }
    ]
  },
  "studio": {
    "title": "ERP Studio",
    "description": "Shape the system to each business – no code needed.",
    "icon": "studio",
    "quick": [
      {
        "label": "Form designer",
        "href": "/studio/forms",
        "primary": false
      },
      {
        "label": "Business setup",
        "href": "/studio/business",
        "primary": true
      }
    ],
    "flow": [],
    "tiles": [
      {
        "name": "Business setup",
        "description": "Industry package, document flow and tracking for each company",
        "badge": "3 businesses",
        "tone": "grey",
        "icon": "biz",
        "href": "/studio/business"
      },
      {
        "name": "Modules",
        "description": "Turn modules on or off within your plan",
        "badge": "7 of 8 on",
        "tone": "green",
        "icon": "puzzle",
        "href": "/studio/modules"
      },
      {
        "name": "Form designer",
        "description": "Add, hide or reorder fields on any screen",
        "badge": "Draft v4",
        "tone": "amber",
        "icon": "form",
        "href": "/studio/forms"
      },
      {
        "name": "Workflows & approvals",
        "description": "Steps, approvers, limits and escalation",
        "badge": "6 workflows",
        "tone": "grey",
        "icon": "flow",
        "href": "/studio/workflows"
      },
      {
        "name": "Report builder",
        "description": "Build your own reports from safe data sets",
        "badge": "4 custom",
        "tone": "grey",
        "icon": "chart",
        "href": "/studio/report-builder"
      },
      {
        "name": "Print templates",
        "description": "Invoice, receipt, quotation, barcode label",
        "badge": "A4 + thermal",
        "tone": "grey",
        "icon": "print",
        "href": "/studio/templates"
      },
      {
        "name": "Numbering series",
        "description": "Document numbers per branch and year",
        "badge": "INV-KCH-0145",
        "tone": "grey",
        "icon": "hash",
        "href": "/studio/numbering"
      },
      {
        "name": "Roles & permissions",
        "description": "Who can view, create, approve and post",
        "badge": "12 roles",
        "tone": "grey",
        "icon": "shield",
        "href": "/studio/roles"
      },
      {
        "name": "Users & invitations",
        "description": "Add staff and give branch access",
        "badge": "8 of 15 users",
        "tone": "blue",
        "icon": "user",
        "href": "/studio/users"
      }
    ]
  }
};
