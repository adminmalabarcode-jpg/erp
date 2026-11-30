// Generated from the approved UI design (Design canvas). Sample data until the API is connected.
import type { FeatureConfig } from './types';

export const FEATURES: Record<string, FeatureConfig> = {
  "/sales/quotations": {
    "module": "sales",
    "slug": "quotations",
    "title": "Quotations",
    "single": "Quotation",
    "description": "Price offers to customers. An approved quote turns into a sales order.",
    "icon": "doc",
    "columns": [
      "Number",
      "Customer",
      "Date",
      "Valid till",
      "Amount"
    ],
    "rows": [
      [
        "QT-0230",
        "Kids Corner",
        "28 Nov",
        "12 Dec",
        "₹18,900",
        "Sent"
      ],
      [
        "QT-0229",
        "St. Mary’s School",
        "27 Nov",
        "11 Dec",
        "₹2,45,000",
        "Approved"
      ],
      [
        "QT-0226",
        "Style Point",
        "25 Nov",
        "09 Dec",
        "₹32,400",
        "Draft"
      ],
      [
        "QT-0221",
        "Trend Wear",
        "10 Nov",
        "24 Nov",
        "₹14,200",
        "Expired"
      ]
    ],
    "kpis": [
      {
        "label": "Open quotes",
        "value": "3"
      },
      {
        "label": "Value open",
        "value": "₹2,96,300"
      },
      {
        "label": "Won this month",
        "value": "62%"
      },
      {
        "label": "Expiring in 7 days",
        "value": "1"
      }
    ],
    "extra": [
      {
        "label": "Price list",
        "value": "Wholesale 2026"
      },
      {
        "label": "Sales person",
        "value": "Meera K"
      },
      {
        "label": "Terms",
        "value": "50% advance, balance on delivery"
      }
    ],
    "actions": [
      {
        "label": "+ New quotation",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Convert to sales order",
        "href": "/sales/orders"
      },
      {
        "label": "Send by email / WhatsApp",
        "href": null
      },
      {
        "label": "Print / PDF",
        "href": null
      },
      {
        "label": "Duplicate",
        "href": null
      }
    ],
    "flow": [
      "sales",
      0
    ],
    "note": "Prices and tax are recalculated when the quote becomes an order."
  },
  "/sales/orders": {
    "module": "sales",
    "slug": "orders",
    "title": "Sales orders",
    "single": "Sales order",
    "description": "Confirmed orders. Stock is reserved until it is delivered.",
    "icon": "list",
    "columns": [
      "Order",
      "Customer",
      "From quote",
      "Order date",
      "Amount"
    ],
    "rows": [
      [
        "SO-0121",
        "St. Mary’s School",
        "QT-0229",
        "28 Nov",
        "₹2,45,000",
        "Partial"
      ],
      [
        "SO-0119",
        "Fashion Hub Traders",
        "—",
        "27 Nov",
        "₹48,200",
        "Delivered"
      ],
      [
        "SO-0117",
        "Trend Wear",
        "—",
        "26 Nov",
        "₹21,600",
        "Approved"
      ],
      [
        "SO-0116",
        "Kids Corner",
        "QT-0224",
        "25 Nov",
        "₹9,800",
        "Draft"
      ]
    ],
    "kpis": [
      {
        "label": "To deliver",
        "value": "6"
      },
      {
        "label": "Stock reserved",
        "value": "1,450 pcs"
      },
      {
        "label": "Value to deliver",
        "value": "₹1,51,400"
      },
      {
        "label": "Late orders",
        "value": "0"
      }
    ],
    "extra": [
      {
        "label": "Warehouse",
        "value": "Main Warehouse"
      },
      {
        "label": "Promised delivery",
        "value": "05 Dec"
      },
      {
        "label": "Stock reserved",
        "value": "Yes"
      }
    ],
    "actions": [
      {
        "label": "+ New sales order",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Create delivery note",
        "href": "/sales/deliveries"
      },
      {
        "label": "Reserve stock",
        "href": null
      },
      {
        "label": "Print order",
        "href": null
      },
      {
        "label": "Cancel order",
        "href": null
      }
    ],
    "flow": [
      "sales",
      1
    ],
    "note": "Partial deliveries keep the order open for the balance."
  },
  "/sales/deliveries": {
    "module": "sales",
    "slug": "deliveries",
    "title": "Delivery notes",
    "single": "Delivery note",
    "description": "Goods leaving the warehouse, full or partial, before they are invoiced.",
    "icon": "truck",
    "columns": [
      "Delivery",
      "Customer",
      "From order",
      "Date",
      "Quantity"
    ],
    "rows": [
      [
        "DN-0094",
        "Fashion Hub Traders",
        "SO-0119",
        "29 Nov",
        "58 pcs",
        "Invoiced"
      ],
      [
        "DN-0093",
        "Trend Wear",
        "SO-0117",
        "28 Nov",
        "36 pcs",
        "Delivered"
      ],
      [
        "DN-0091",
        "St. Mary’s School",
        "SO-0121",
        "28 Nov",
        "1,200 pcs",
        "Partial"
      ],
      [
        "DN-0090",
        "Style Point",
        "SO-0114",
        "27 Nov",
        "40 pcs",
        "Invoiced"
      ]
    ],
    "kpis": [
      {
        "label": "To invoice",
        "value": "3"
      },
      {
        "label": "Delivered this week",
        "value": "1,334 pcs"
      },
      {
        "label": "In transit",
        "value": "1"
      },
      {
        "label": "E-way bills",
        "value": "2 active"
      }
    ],
    "extra": [
      {
        "label": "Vehicle",
        "value": "KL-07-BX-2210"
      },
      {
        "label": "E-way bill",
        "value": "3410 2219 8871"
      },
      {
        "label": "Packed by",
        "value": "Ravi P"
      }
    ],
    "actions": [
      {
        "label": "+ New delivery",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Make invoice",
        "href": "/sales/invoices/new"
      },
      {
        "label": "Print delivery challan",
        "href": null
      },
      {
        "label": "Record proof of delivery",
        "href": null
      }
    ],
    "flow": [
      "sales",
      2
    ],
    "note": "Stock leaves the warehouse when the delivery note is posted."
  },
  "/sales/invoices": {
    "module": "sales",
    "slug": "invoices",
    "title": "Sales invoices",
    "single": "Sales invoice",
    "description": "Tax invoices with GST. Posting updates stock, receivables and the ledger.",
    "icon": "doc",
    "columns": [
      "Invoice",
      "Customer",
      "Date",
      "Due date",
      "Amount",
      "Balance"
    ],
    "rows": [
      [
        "INV-KCH-0145",
        "Walk-in customer",
        "30 Nov",
        "30 Nov",
        "₹3,480",
        "₹0",
        "Paid"
      ],
      [
        "INV-KCH-0144",
        "Fashion Hub Traders",
        "29 Nov",
        "29 Dec",
        "₹48,200",
        "₹48,200",
        "Pending"
      ],
      [
        "INV-KCH-0139",
        "Style Point",
        "14 Oct",
        "13 Nov",
        "₹36,000",
        "₹36,000",
        "Overdue"
      ],
      [
        "INV-KCH-0137",
        "Trend Wear",
        "22 Nov",
        "22 Dec",
        "₹21,600",
        "₹21,600",
        "Posted"
      ]
    ],
    "kpis": [
      {
        "label": "Unpaid",
        "value": "9"
      },
      {
        "label": "Overdue",
        "value": "₹74,000"
      },
      {
        "label": "Billed this month",
        "value": "₹12,36,000"
      },
      {
        "label": "Pending approval",
        "value": "1"
      }
    ],
    "extra": [
      {
        "label": "Place of supply",
        "value": "32 – Kerala"
      },
      {
        "label": "GST",
        "value": "CGST + SGST 5%"
      },
      {
        "label": "E-invoice IRN",
        "value": "Generated"
      }
    ],
    "actions": [
      {
        "label": "+ New invoice",
        "href": "/sales/invoices/new",
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Open invoice",
        "href": "/sales/invoices/new"
      },
      {
        "label": "Receive payment",
        "href": "/sales/receipts"
      },
      {
        "label": "Print / e-invoice",
        "href": null
      },
      {
        "label": "Create return",
        "href": "/sales/returns"
      }
    ],
    "flow": [
      "sales",
      3
    ],
    "note": "A posted invoice can’t be edited. Use a return or credit note to correct it."
  },
  "/sales/receipts": {
    "module": "sales",
    "slug": "receipts",
    "title": "Customer receipts",
    "single": "Receipt",
    "description": "Money received from customers, matched against their invoices.",
    "icon": "cash",
    "columns": [
      "Receipt",
      "Customer",
      "Date",
      "Mode",
      "Amount",
      "Allocated"
    ],
    "rows": [
      [
        "RCPT-0310",
        "Style Point",
        "29 Nov",
        "NEFT",
        "₹20,000",
        "₹0",
        "Unallocated"
      ],
      [
        "RCPT-0308",
        "Trend Wear",
        "28 Nov",
        "UPI",
        "₹10,000",
        "₹0",
        "Unallocated"
      ],
      [
        "RCPT-0294",
        "Fashion Hub Traders",
        "15 Nov",
        "Cheque",
        "₹50,000",
        "₹50,000",
        "Allocated"
      ],
      [
        "RCPT-0290",
        "Style Point",
        "02 Nov",
        "NEFT",
        "₹60,000",
        "₹60,000",
        "Allocated"
      ]
    ],
    "kpis": [
      {
        "label": "Received this month",
        "value": "₹1,40,000"
      },
      {
        "label": "To allocate",
        "value": "₹30,000"
      },
      {
        "label": "Cheques to deposit",
        "value": "0"
      },
      {
        "label": "Advances held",
        "value": "₹0"
      }
    ],
    "extra": [
      {
        "label": "Deposited to",
        "value": "HDFC Current A/c"
      },
      {
        "label": "Reference",
        "value": "UTR 7781 2290"
      }
    ],
    "actions": [
      {
        "label": "+ New receipt",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Allocate to invoices",
        "href": null
      },
      {
        "label": "Print receipt",
        "href": null
      },
      {
        "label": "Send acknowledgement",
        "href": null
      }
    ],
    "flow": [
      "sales",
      4
    ],
    "note": "An unallocated receipt stays as an advance until it is matched."
  },
  "/sales/returns": {
    "module": "sales",
    "slug": "returns",
    "title": "Returns & credit notes",
    "single": "Return",
    "description": "Goods coming back from customers, inspection, restock and credit.",
    "icon": "back",
    "columns": [
      "Number",
      "Customer",
      "Against",
      "Date",
      "Value"
    ],
    "rows": [
      [
        "SR-0021",
        "Style Point",
        "INV-KCH-0131",
        "29 Nov",
        "₹2,150",
        "Inspecting"
      ],
      [
        "SR-0020",
        "Walk-in customer",
        "INV-KCH-0128",
        "28 Nov",
        "₹899",
        "Inspecting"
      ],
      [
        "CN-0012",
        "Style Point",
        "SR-0019",
        "27 Nov",
        "₹2,150",
        "Open"
      ],
      [
        "CN-0011",
        "Kids Corner",
        "SR-0018",
        "24 Nov",
        "₹1,400",
        "Settled"
      ]
    ],
    "kpis": [
      {
        "label": "To inspect",
        "value": "2"
      },
      {
        "label": "Credit notes open",
        "value": "₹2,150"
      },
      {
        "label": "Returns this month",
        "value": "1.8% of sales"
      },
      {
        "label": "Top reason",
        "value": "Size exchange"
      }
    ],
    "extra": [
      {
        "label": "Reason",
        "value": "Size exchange"
      },
      {
        "label": "Restock to",
        "value": "Kochi Store"
      },
      {
        "label": "Refund mode",
        "value": "Credit note"
      }
    ],
    "actions": [
      {
        "label": "+ New return",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Inspect & restock",
        "href": null
      },
      {
        "label": "Issue credit note",
        "href": null
      },
      {
        "label": "Refund to customer",
        "href": null
      },
      {
        "label": "Print",
        "href": null
      }
    ],
    "flow": [
      "sales",
      5
    ],
    "note": "Damaged returns go to a separate “damaged” location, not saleable stock."
  },
  "/sales/schemes": {
    "module": "sales",
    "slug": "schemes",
    "title": "Discounts & schemes",
    "single": "Scheme",
    "description": "Offers and discount rules, with limits that need approval.",
    "icon": "tag",
    "columns": [
      "Scheme",
      "Type",
      "Applies to",
      "Valid",
      "Discount"
    ],
    "rows": [
      [
        "Wedding season 10%",
        "Percentage",
        "Women › Sarees",
        "01–31 Dec",
        "10%",
        "Active"
      ],
      [
        "Buy 3 tees, pay 2",
        "Buy X get Y",
        "Men › T-shirts",
        "Ongoing",
        "1 free",
        "Active"
      ],
      [
        "Wholesale volume",
        "Slab",
        "Wholesale customers",
        "FY 2026–27",
        "3–7%",
        "Active"
      ],
      [
        "Diwali flat ₹200",
        "Flat",
        "Bills above ₹1,999",
        "Ended 05 Nov",
        "₹200",
        "Expired"
      ]
    ],
    "kpis": [
      {
        "label": "Active schemes",
        "value": "3"
      },
      {
        "label": "Discount given (Nov)",
        "value": "₹38,400"
      },
      {
        "label": "Needs approval above",
        "value": "10%"
      }
    ],
    "extra": [
      {
        "label": "Stack with other offers",
        "value": "No"
      },
      {
        "label": "Approval",
        "value": "Sales manager above 10%"
      }
    ],
    "actions": [
      {
        "label": "+ New scheme",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Edit scheme",
        "href": null
      },
      {
        "label": "Pause",
        "href": null
      },
      {
        "label": "Duplicate",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/purchase/requests": {
    "module": "purchase",
    "slug": "requests",
    "title": "Purchase requests",
    "single": "Purchase request",
    "description": "Requests from branches or reorder rules, waiting for approval.",
    "icon": "hand",
    "columns": [
      "Request",
      "Requested by",
      "Reason",
      "Date",
      "Est. value"
    ],
    "rows": [
      [
        "PR-0044",
        "Reorder rule – Kochi Store",
        "Low stock: 6 SKUs",
        "30 Nov",
        "₹54,000",
        "Pending"
      ],
      [
        "PR-0043",
        "Anil Raj",
        "Wedding season",
        "29 Nov",
        "₹1,80,000",
        "Pending"
      ],
      [
        "PR-0041",
        "Meera K",
        "School uniforms order",
        "24 Nov",
        "₹1,25,000",
        "Approved"
      ],
      [
        "PR-0039",
        "Reorder rule – Main",
        "Low stock: 3 SKUs",
        "20 Nov",
        "₹22,000",
        "Rejected"
      ]
    ],
    "kpis": [
      {
        "label": "To approve",
        "value": "2"
      },
      {
        "label": "Value waiting",
        "value": "₹2,34,000"
      },
      {
        "label": "Auto-raised by reorder",
        "value": "1"
      }
    ],
    "extra": [
      {
        "label": "Needed by",
        "value": "10 Dec"
      },
      {
        "label": "Approver",
        "value": "Branch manager"
      }
    ],
    "actions": [
      {
        "label": "+ New request",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Approve & make PO",
        "href": "/purchase/orders"
      },
      {
        "label": "Reject",
        "href": null
      },
      {
        "label": "Edit items",
        "href": null
      }
    ],
    "flow": [
      "purchase",
      0
    ],
    "note": "Every change here is recorded in the audit trail."
  },
  "/purchase/orders": {
    "module": "purchase",
    "slug": "orders",
    "title": "Purchase orders",
    "single": "Purchase order",
    "description": "Orders sent to suppliers, with size and colour quantities.",
    "icon": "doc",
    "columns": [
      "PO",
      "Supplier",
      "Date",
      "Expected",
      "Amount",
      "Received"
    ],
    "rows": [
      [
        "PO-0087",
        "Tirupur Knits",
        "24 Nov",
        "30 Nov",
        "₹1,25,000",
        "98%",
        "Partial"
      ],
      [
        "PO-0086",
        "Surat Silk Mills",
        "23 Nov",
        "05 Dec",
        "₹2,10,000",
        "0%",
        "Approved"
      ],
      [
        "PO-0084",
        "Denim Hub",
        "20 Nov",
        "02 Dec",
        "₹96,000",
        "0%",
        "Sent"
      ],
      [
        "PO-0083",
        "Surat Silk Mills",
        "12 Nov",
        "20 Nov",
        "₹62,400",
        "100%",
        "Closed"
      ]
    ],
    "kpis": [
      {
        "label": "Open POs",
        "value": "5"
      },
      {
        "label": "Value to receive",
        "value": "₹3,08,500"
      },
      {
        "label": "Late suppliers",
        "value": "0"
      }
    ],
    "extra": [
      {
        "label": "From request",
        "value": "PR-0041"
      },
      {
        "label": "Payment terms",
        "value": "Net 45"
      },
      {
        "label": "Deliver to",
        "value": "Main Warehouse"
      }
    ],
    "actions": [
      {
        "label": "+ New purchase order",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Receive goods (GRN)",
        "href": "/purchase/grn"
      },
      {
        "label": "Send to supplier",
        "href": null
      },
      {
        "label": "Amend PO",
        "href": null
      },
      {
        "label": "Close balance",
        "href": null
      }
    ],
    "flow": [
      "purchase",
      1
    ],
    "note": "Every change here is recorded in the audit trail."
  },
  "/purchase/grn": {
    "module": "purchase",
    "slug": "grn",
    "title": "Goods receipt (GRN)",
    "single": "Goods receipt",
    "description": "Goods received against a PO. Stock is added when the GRN is posted.",
    "icon": "box",
    "columns": [
      "GRN",
      "Supplier",
      "Against PO",
      "Date",
      "Received",
      "Rejected"
    ],
    "rows": [
      [
        "GRN-0062",
        "Tirupur Knits",
        "PO-0087",
        "30 Nov",
        "351 pcs",
        "3 pcs",
        "Draft"
      ],
      [
        "GRN-0061",
        "Surat Silk Mills",
        "PO-0083",
        "20 Nov",
        "300 mtr",
        "0",
        "Posted"
      ],
      [
        "GRN-0059",
        "Denim Hub",
        "PO-0081",
        "14 Nov",
        "160 pcs",
        "0",
        "Billed"
      ],
      [
        "GRN-0055",
        "Tirupur Knits",
        "PO-0079",
        "02 Nov",
        "480 pcs",
        "5 pcs",
        "Billed"
      ]
    ],
    "kpis": [
      {
        "label": "To post",
        "value": "1"
      },
      {
        "label": "Posted, not billed",
        "value": "1"
      },
      {
        "label": "Rejected this month",
        "value": "8 pcs"
      }
    ],
    "extra": [
      {
        "label": "Warehouse",
        "value": "Main Warehouse · Bin A-12"
      },
      {
        "label": "Supplier challan",
        "value": "TK/2211"
      },
      {
        "label": "Checked by",
        "value": "Ravi P"
      }
    ],
    "actions": [
      {
        "label": "+ New GRN",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Post GRN · add to stock",
        "href": null
      },
      {
        "label": "Make bill",
        "href": "/purchase/bills"
      },
      {
        "label": "Return rejected items",
        "href": "/purchase/returns"
      },
      {
        "label": "Print barcode labels",
        "href": null
      }
    ],
    "flow": [
      "purchase",
      2
    ],
    "note": "Short pieces keep the PO open. Rejected pieces can be returned from here."
  },
  "/purchase/bills": {
    "module": "purchase",
    "slug": "bills",
    "title": "Purchase bills",
    "single": "Purchase bill",
    "description": "Supplier invoices, checked against PO and GRN before payment.",
    "icon": "receipt",
    "columns": [
      "Bill",
      "Supplier",
      "Supplier bill no.",
      "Date",
      "Due",
      "Amount"
    ],
    "rows": [
      [
        "PB-0233",
        "Surat Silk Mills",
        "SSM/1182",
        "21 Nov",
        "05 Dec",
        "₹62,400",
        "Due"
      ],
      [
        "PB-0232",
        "Tirupur Knits",
        "TK/2190",
        "28 Nov",
        "12 Jan",
        "₹57,800",
        "Posted"
      ],
      [
        "PB-0231",
        "Denim Hub",
        "DH-559",
        "15 Nov",
        "30 Nov",
        "₹48,000",
        "Paid"
      ],
      [
        "PB-0229",
        "Tirupur Knits",
        "TK/2154",
        "04 Nov",
        "19 Dec",
        "₹1,63,500",
        "Due"
      ]
    ],
    "kpis": [
      {
        "label": "Due this week",
        "value": "₹62,400"
      },
      {
        "label": "Total payable",
        "value": "₹2,73,900"
      },
      {
        "label": "3-way match issues",
        "value": "0"
      }
    ],
    "extra": [
      {
        "label": "3-way match",
        "value": "PO · GRN · bill agree"
      },
      {
        "label": "Input GST",
        "value": "Claimable"
      }
    ],
    "actions": [
      {
        "label": "+ New bill",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Pay supplier",
        "href": "/purchase/payments"
      },
      {
        "label": "View PO & GRN",
        "href": null
      },
      {
        "label": "Raise debit note",
        "href": "/purchase/returns"
      }
    ],
    "flow": [
      "purchase",
      3
    ],
    "note": "Every change here is recorded in the audit trail."
  },
  "/purchase/payments": {
    "module": "purchase",
    "slug": "payments",
    "title": "Supplier payments",
    "single": "Payment",
    "description": "Payments to suppliers, allocated against their bills.",
    "icon": "cash",
    "columns": [
      "Payment",
      "Supplier",
      "Date",
      "Mode",
      "Amount",
      "Against"
    ],
    "rows": [
      [
        "PAY-0118",
        "Denim Hub",
        "28 Nov",
        "NEFT",
        "₹48,000",
        "PB-0231",
        "Allocated"
      ],
      [
        "PAY-0112",
        "Tirupur Knits",
        "20 Nov",
        "NEFT",
        "₹50,000",
        "PB-0229",
        "Allocated"
      ],
      [
        "PAY-0119",
        "Surat Silk Mills",
        "05 Dec",
        "NEFT",
        "₹62,400",
        "PB-0233",
        "Scheduled"
      ],
      [
        "PAY-0110",
        "Kochi Properties",
        "05 Nov",
        "NEFT",
        "₹60,000",
        "Rent",
        "Allocated"
      ]
    ],
    "kpis": [
      {
        "label": "Paid this month",
        "value": "₹1,58,000"
      },
      {
        "label": "Scheduled",
        "value": "₹62,400"
      },
      {
        "label": "Awaiting approval",
        "value": "0"
      }
    ],
    "extra": [
      {
        "label": "Paid from",
        "value": "HDFC Current A/c"
      },
      {
        "label": "Approved by",
        "value": "Owner"
      }
    ],
    "actions": [
      {
        "label": "+ New payment",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Print voucher",
        "href": null
      },
      {
        "label": "Send remittance advice",
        "href": null
      },
      {
        "label": "Cancel payment",
        "href": null
      }
    ],
    "flow": [
      "purchase",
      4
    ],
    "note": "Every change here is recorded in the audit trail."
  },
  "/purchase/returns": {
    "module": "purchase",
    "slug": "returns",
    "title": "Purchase returns & debit notes",
    "single": "Return",
    "description": "Goods sent back to suppliers and the debit notes that follow.",
    "icon": "back",
    "columns": [
      "Number",
      "Supplier",
      "From",
      "Date",
      "Value"
    ],
    "rows": [
      [
        "PR-RET-009",
        "Tirupur Knits",
        "GRN-0062",
        "30 Nov",
        "₹2,610",
        "Draft"
      ],
      [
        "PR-RET-008",
        "Surat Silk Mills",
        "PB-0227",
        "22 Nov",
        "₹7,800",
        "Dispatched"
      ],
      [
        "DBN-0015",
        "Surat Silk Mills",
        "PR-RET-008",
        "24 Nov",
        "₹7,800",
        "Open"
      ],
      [
        "DBN-0014",
        "Tirupur Knits",
        "PR-RET-007",
        "18 Nov",
        "₹7,800",
        "Adjusted"
      ]
    ],
    "kpis": [
      {
        "label": "Returns open",
        "value": "2"
      },
      {
        "label": "Debit notes to adjust",
        "value": "₹7,800"
      }
    ],
    "extra": [
      {
        "label": "Reason",
        "value": "Stitching defect"
      },
      {
        "label": "Transport",
        "value": "Supplier pickup"
      }
    ],
    "actions": [
      {
        "label": "+ New return",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Dispatch to supplier",
        "href": null
      },
      {
        "label": "Make debit note",
        "href": null
      },
      {
        "label": "Print",
        "href": null
      }
    ],
    "flow": [
      "purchase",
      5
    ],
    "note": "Every change here is recorded in the audit trail."
  },
  "/purchase/landed-cost": {
    "module": "purchase",
    "slug": "landed-cost",
    "title": "Landed cost",
    "single": "Landed cost voucher",
    "description": "Freight, loading and duty spread over the goods they belong to.",
    "icon": "calc",
    "columns": [
      "Voucher",
      "Against GRN",
      "Cost",
      "Amount",
      "Split by"
    ],
    "rows": [
      [
        "LC-0013",
        "GRN-0062",
        "Freight – bill awaited",
        "₹3,500",
        "Quantity",
        "Draft"
      ],
      [
        "LC-0012",
        "GRN-0061",
        "Freight – VRL Logistics",
        "₹4,800",
        "Value",
        "Posted"
      ],
      [
        "LC-0011",
        "GRN-0059",
        "Loading & unloading",
        "₹1,200",
        "Quantity",
        "Posted"
      ]
    ],
    "kpis": [
      {
        "label": "Added to stock cost (Nov)",
        "value": "₹6,000"
      },
      {
        "label": "Average uplift",
        "value": "1.9%"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New voucher",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Post & update item cost",
        "href": null
      },
      {
        "label": "Edit split",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/inventory/items": {
    "module": "inventory",
    "slug": "items",
    "title": "Items",
    "single": "Item",
    "description": "All items with their variants, stock and selling price.",
    "icon": "tag",
    "columns": [
      "Item",
      "Code",
      "Category",
      "Variants",
      "Stock",
      "MRP"
    ],
    "rows": [
      [
        "Cotton Shirt",
        "SHR-001",
        "Men › Shirts",
        "15",
        "412 pcs",
        "₹899",
        "Active"
      ],
      [
        "Slim Jeans",
        "JNS-014",
        "Men › Jeans",
        "10",
        "268 pcs",
        "₹1,499",
        "Active"
      ],
      [
        "Printed Kurti",
        "KRT-022",
        "Women › Kurtis",
        "15",
        "356 pcs",
        "₹749",
        "Active"
      ],
      [
        "Polo T-shirt",
        "POL-021",
        "Men › T-shirts",
        "15",
        "351 pcs",
        "₹649",
        "Draft"
      ],
      [
        "Linen Saree",
        "SAR-031",
        "Women › Sarees",
        "2",
        "42 pcs",
        "₹2,299",
        "Active"
      ]
    ],
    "kpis": [
      {
        "label": "Items",
        "value": "412"
      },
      {
        "label": "SKUs",
        "value": "4,812"
      },
      {
        "label": "Without barcode",
        "value": "0"
      },
      {
        "label": "Draft items",
        "value": "1"
      }
    ],
    "extra": [
      {
        "label": "Barcode",
        "value": "8901234560030"
      },
      {
        "label": "HSN",
        "value": "6205"
      },
      {
        "label": "GST",
        "value": "5%"
      }
    ],
    "actions": [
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
    "rowActions": [
      {
        "label": "Edit item",
        "href": "/inventory/items/new"
      },
      {
        "label": "Print barcode labels",
        "href": null
      },
      {
        "label": "Stock by warehouse",
        "href": "/inventory/stock"
      },
      {
        "label": "Deactivate",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/inventory/units": {
    "module": "inventory",
    "slug": "units",
    "title": "Units of measure",
    "single": "Unit",
    "description": "Units used for buying, stocking and selling, and how they convert.",
    "icon": "ruler",
    "columns": [
      "Code",
      "Name",
      "Decimals",
      "Used by",
      "Conversion"
    ],
    "rows": [
      [
        "Pcs",
        "Pieces",
        "0",
        "398 items",
        "Base unit",
        "Active"
      ],
      [
        "Box",
        "Box",
        "0",
        "64 items",
        "1 Box = 6 Pcs",
        "Active"
      ],
      [
        "Dzn",
        "Dozen",
        "0",
        "40 items",
        "1 Dozen = 12 Pcs",
        "Active"
      ],
      [
        "Ctn",
        "Carton",
        "0",
        "120 items",
        "1 Carton = 24 Pcs",
        "Active"
      ],
      [
        "Mtr",
        "Metre",
        "2",
        "14 items",
        "Fabric",
        "Active"
      ]
    ],
    "kpis": [
      {
        "label": "Units",
        "value": "6"
      },
      {
        "label": "Conversions",
        "value": "9"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New unit",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Edit unit",
        "href": null
      },
      {
        "label": "Add conversion",
        "href": null
      },
      {
        "label": "Deactivate",
        "href": null
      }
    ],
    "flow": null,
    "note": "A unit in use can’t be deleted, only deactivated."
  },
  "/inventory/categories": {
    "module": "inventory",
    "slug": "categories",
    "title": "Categories & brands",
    "single": "Category",
    "description": "Group items for reports, tax defaults and price rules.",
    "icon": "layers",
    "columns": [
      "Category",
      "Parent",
      "Items",
      "HSN",
      "GST"
    ],
    "rows": [
      [
        "Men",
        "—",
        "182",
        "—",
        "—",
        "Active"
      ],
      [
        "Men › Shirts",
        "Men",
        "64",
        "6205",
        "5% / 12%",
        "Active"
      ],
      [
        "Women › Sarees",
        "Women",
        "38",
        "5407",
        "5%",
        "Active"
      ],
      [
        "Kids",
        "—",
        "74",
        "—",
        "—",
        "Active"
      ],
      [
        "Brand · Urban Thread",
        "Brands",
        "46",
        "—",
        "—",
        "Active"
      ]
    ],
    "kpis": [
      {
        "label": "Categories",
        "value": "18"
      },
      {
        "label": "Brands",
        "value": "9"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New brand",
        "href": null,
        "primary": false
      },
      {
        "label": "+ New category",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Edit",
        "href": null
      },
      {
        "label": "Move items",
        "href": null
      },
      {
        "label": "Deactivate",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/inventory/attributes": {
    "module": "inventory",
    "slug": "attributes",
    "title": "Sizes, colours & attributes",
    "single": "Attribute",
    "description": "Size sets, colours and other attributes. Variant attributes create SKUs.",
    "icon": "grid",
    "columns": [
      "Attribute",
      "Values",
      "Used for",
      "Makes variants",
      "Items"
    ],
    "rows": [
      [
        "Size (adult)",
        "S, M, L, XL, XXL",
        "Shirts, T-shirts, Kurtis",
        "Yes",
        "220",
        "Active"
      ],
      [
        "Size (waist)",
        "28 to 40",
        "Jeans, trousers",
        "Yes",
        "56",
        "Active"
      ],
      [
        "Colour",
        "24 colours",
        "All garments",
        "Yes",
        "398",
        "Active"
      ],
      [
        "Fabric",
        "Cotton, Linen, Silk…",
        "All garments",
        "No",
        "398",
        "Active"
      ],
      [
        "Season",
        "Summer, Winter, All",
        "All",
        "No",
        "120",
        "Active"
      ]
    ],
    "kpis": [
      {
        "label": "Attributes",
        "value": "5"
      },
      {
        "label": "Size charts",
        "value": "3"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New attribute",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Edit values",
        "href": null
      },
      {
        "label": "Size chart",
        "href": null
      },
      {
        "label": "Deactivate",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/inventory/price-lists": {
    "module": "inventory",
    "slug": "price-lists",
    "title": "Price lists",
    "single": "Price list",
    "description": "Selling prices by customer type, with start dates.",
    "icon": "rupee",
    "columns": [
      "Price list",
      "For",
      "Currency",
      "Valid from",
      "Items"
    ],
    "rows": [
      [
        "Retail (MRP)",
        "Walk-in & POS",
        "INR",
        "01 Apr 2026",
        "412",
        "Active"
      ],
      [
        "Wholesale 2026",
        "Trade customers",
        "INR",
        "01 Apr 2026",
        "398",
        "Active"
      ],
      [
        "Distributor",
        "Distributors",
        "INR",
        "01 Dec 2026",
        "210",
        "Scheduled"
      ],
      [
        "Online store",
        "Website",
        "INR",
        "01 Jun 2026",
        "180",
        "Active"
      ]
    ],
    "kpis": [
      {
        "label": "Price lists",
        "value": "4"
      },
      {
        "label": "Changes scheduled",
        "value": "1"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "Bulk update from Excel",
        "href": null,
        "primary": false
      },
      {
        "label": "+ New price list",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Edit prices",
        "href": null
      },
      {
        "label": "Copy with % change",
        "href": null
      },
      {
        "label": "Schedule end date",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/inventory/transfers": {
    "module": "inventory",
    "slug": "transfers",
    "title": "Stock transfers",
    "single": "Transfer",
    "description": "Move selected sizes and colours between warehouses and branches.",
    "icon": "swap",
    "columns": [
      "Transfer",
      "From",
      "To",
      "Date",
      "Quantity"
    ],
    "rows": [
      [
        "TRF-0033",
        "Main Warehouse",
        "Kochi Store",
        "30 Nov",
        "60 pcs",
        "In transit"
      ],
      [
        "TRF-0032",
        "Main Warehouse",
        "Thrissur Store",
        "29 Nov",
        "120 pcs",
        "In transit"
      ],
      [
        "TRF-0031",
        "Kochi Store",
        "Main Warehouse",
        "25 Nov",
        "18 pcs",
        "Received"
      ],
      [
        "TRF-0030",
        "Main Warehouse",
        "Kochi Store",
        "20 Nov",
        "90 pcs",
        "Received"
      ]
    ],
    "kpis": [
      {
        "label": "In transit",
        "value": "2"
      },
      {
        "label": "Pieces moving",
        "value": "180 pcs"
      },
      {
        "label": "Shortages reported",
        "value": "0"
      }
    ],
    "extra": [
      {
        "label": "Dispatched by",
        "value": "Ravi P"
      },
      {
        "label": "Vehicle",
        "value": "Own van"
      }
    ],
    "actions": [
      {
        "label": "+ New transfer",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Receive at destination",
        "href": null
      },
      {
        "label": "Print transfer note",
        "href": null
      },
      {
        "label": "Report shortage",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/inventory/adjustments": {
    "module": "inventory",
    "slug": "adjustments",
    "title": "Stock adjustments",
    "single": "Adjustment",
    "description": "Damaged, lost or found stock. Large changes need approval.",
    "icon": "edit",
    "columns": [
      "Number",
      "Warehouse",
      "Reason",
      "Date",
      "Qty change",
      "Value"
    ],
    "rows": [
      [
        "ADJ-019",
        "Main Warehouse",
        "Damaged",
        "30 Nov",
        "−14 pcs",
        "−₹5,740",
        "Pending"
      ],
      [
        "ADJ-018",
        "Kochi Store",
        "Found in count",
        "24 Nov",
        "+6 pcs",
        "+₹2,460",
        "Approved"
      ],
      [
        "ADJ-017",
        "Kochi Store",
        "Theft / loss",
        "15 Nov",
        "−3 pcs",
        "−₹1,950",
        "Approved"
      ]
    ],
    "kpis": [
      {
        "label": "To approve",
        "value": "1"
      },
      {
        "label": "Net this month",
        "value": "−₹5,230"
      }
    ],
    "extra": [
      {
        "label": "Approver",
        "value": "Warehouse manager"
      }
    ],
    "actions": [
      {
        "label": "+ New adjustment",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Approve",
        "href": null
      },
      {
        "label": "Reject",
        "href": null
      },
      {
        "label": "Attach photo",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/inventory/counts": {
    "module": "inventory",
    "slug": "counts",
    "title": "Stock count",
    "single": "Stock count",
    "description": "Physical counts and the difference from system stock.",
    "icon": "hand",
    "columns": [
      "Count",
      "Warehouse",
      "Scope",
      "Date",
      "Variance"
    ],
    "rows": [
      [
        "CNT-008",
        "Kochi Store",
        "Full count",
        "15 Dec",
        "—",
        "Scheduled"
      ],
      [
        "CNT-007",
        "Main Warehouse",
        "Men › Shirts",
        "24 Nov",
        "+6 pcs",
        "Completed"
      ],
      [
        "CNT-006",
        "Kochi Store",
        "Kids",
        "10 Nov",
        "−3 pcs",
        "Completed"
      ]
    ],
    "kpis": [
      {
        "label": "Next count",
        "value": "15 Dec"
      },
      {
        "label": "Accuracy (last 3)",
        "value": "99.6%"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ Plan a count",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Start counting (scan)",
        "href": null
      },
      {
        "label": "Review variance",
        "href": null
      },
      {
        "label": "Post adjustment",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/inventory/warehouses": {
    "module": "inventory",
    "slug": "warehouses",
    "title": "Warehouses & bins",
    "single": "Warehouse",
    "description": "Stock locations under each branch, with bins inside them.",
    "icon": "home",
    "columns": [
      "Code",
      "Name",
      "Branch",
      "Bins",
      "Stock value"
    ],
    "rows": [
      [
        "WH-MAIN",
        "Main Warehouse",
        "Kochi Branch",
        "48",
        "₹31,20,000",
        "Active"
      ],
      [
        "WH-KCH",
        "Kochi Store",
        "Kochi Branch",
        "12",
        "₹7,40,000",
        "Active"
      ],
      [
        "WH-TCR",
        "Thrissur Store",
        "Thrissur Branch",
        "10",
        "₹0",
        "Draft"
      ]
    ],
    "kpis": [
      {
        "label": "Warehouses",
        "value": "3"
      },
      {
        "label": "Stock value",
        "value": "₹38,60,000"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New warehouse",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Edit",
        "href": null
      },
      {
        "label": "Manage bins",
        "href": null
      },
      {
        "label": "Set negative stock rule",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/parties/groups": {
    "module": "parties",
    "slug": "groups",
    "title": "Customer groups & credit terms",
    "single": "Group",
    "description": "Groups decide default credit terms and price list for their members.",
    "icon": "layers",
    "columns": [
      "Group",
      "Type",
      "Credit terms",
      "Price list",
      "Members"
    ],
    "rows": [
      [
        "Wholesale traders",
        "Customer",
        "Net 30 · ₹2,00,000 limit",
        "Wholesale 2026",
        "64",
        "Active"
      ],
      [
        "Institutions",
        "Customer",
        "50% advance",
        "Quotation based",
        "12",
        "Active"
      ],
      [
        "Retail chains",
        "Customer",
        "Net 15",
        "Distributor",
        "8",
        "Active"
      ],
      [
        "Garment mills",
        "Supplier",
        "Net 45",
        "—",
        "22",
        "Active"
      ],
      [
        "Fabric suppliers",
        "Supplier",
        "Net 30",
        "—",
        "16",
        "Active"
      ]
    ],
    "kpis": [
      {
        "label": "Customer groups",
        "value": "3"
      },
      {
        "label": "Supplier groups",
        "value": "2"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New group",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Edit terms",
        "href": null
      },
      {
        "label": "View members",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/parties/ageing": {
    "module": "parties",
    "slug": "ageing",
    "title": "Ageing & overdue",
    "single": "Party",
    "description": "How long each balance has been outstanding.",
    "icon": "clock",
    "columns": [
      "Party",
      "Type",
      "0–30 days",
      "31–60",
      "61–90",
      "90+"
    ],
    "rows": [
      [
        "Fashion Hub Traders",
        "Customer",
        "₹1,37,400",
        "₹38,000",
        "₹0",
        "₹0",
        "Near limit"
      ],
      [
        "Style Point",
        "Customer",
        "₹0",
        "₹36,000",
        "₹0",
        "₹0",
        "Overdue"
      ],
      [
        "Trend Wear",
        "Customer",
        "₹21,600",
        "₹0",
        "₹0",
        "₹0",
        "Current"
      ],
      [
        "Tirupur Knits",
        "Supplier",
        "₹1,63,500",
        "₹0",
        "₹0",
        "₹0",
        "Due"
      ],
      [
        "Surat Silk Mills",
        "Supplier",
        "₹62,400",
        "₹0",
        "₹0",
        "₹0",
        "Due"
      ]
    ],
    "kpis": [
      {
        "label": "Receivable overdue",
        "value": "₹74,000"
      },
      {
        "label": "Payable due this week",
        "value": "₹62,400"
      }
    ],
    "extra": [],
    "actions": [],
    "rowActions": [
      {
        "label": "Open ledger",
        "href": "/parties/customers"
      },
      {
        "label": "Send reminder",
        "href": null
      },
      {
        "label": "Send statement",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/parties/statements": {
    "module": "parties",
    "slug": "statements",
    "title": "Statements",
    "single": "Statement",
    "description": "Account statements to send to customers and suppliers.",
    "icon": "doc",
    "columns": [
      "Party",
      "Period",
      "Closing balance",
      "Send by",
      "Sent on"
    ],
    "rows": [
      [
        "Fashion Hub Traders",
        "Nov 2026",
        "₹1,75,400",
        "Email",
        "—",
        "Ready"
      ],
      [
        "Style Point",
        "Nov 2026",
        "₹36,000",
        "WhatsApp",
        "—",
        "Ready"
      ],
      [
        "Trend Wear",
        "Oct 2026",
        "₹21,600",
        "Email",
        "01 Nov",
        "Sent"
      ],
      [
        "Tirupur Knits",
        "Oct 2026",
        "₹1,13,500",
        "Email",
        "01 Nov",
        "Sent"
      ]
    ],
    "kpis": [
      {
        "label": "Ready to send",
        "value": "2"
      },
      {
        "label": "Auto-send",
        "value": "1st of each month"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "Send all ready",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Preview",
        "href": null
      },
      {
        "label": "Send now",
        "href": null
      },
      {
        "label": "Download PDF",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/parties/import": {
    "module": "parties",
    "slug": "import",
    "title": "Import parties",
    "single": "Import batch",
    "description": "Bring customers and suppliers in from Excel, with a check before saving.",
    "icon": "up",
    "columns": [
      "Batch",
      "File",
      "Type",
      "Rows",
      "Errors"
    ],
    "rows": [
      [
        "IMP-006",
        "suppliers_2026.xlsx",
        "Suppliers",
        "40",
        "2",
        "Review"
      ],
      [
        "IMP-005",
        "customers_nov.xlsx",
        "Customers",
        "126",
        "0",
        "Completed"
      ],
      [
        "IMP-004",
        "opening_balances.xlsx",
        "Opening balances",
        "164",
        "0",
        "Completed"
      ]
    ],
    "kpis": [
      {
        "label": "Template",
        "value": "Customers, suppliers, balances"
      },
      {
        "label": "Duplicate check",
        "value": "GSTIN + phone"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "Download template",
        "href": null,
        "primary": false
      },
      {
        "label": "+ Upload file",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Fix errors",
        "href": null
      },
      {
        "label": "Import valid rows",
        "href": null
      },
      {
        "label": "Discard batch",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/finance/journals": {
    "module": "finance",
    "slug": "journals",
    "title": "Journal entries",
    "single": "Journal",
    "description": "Manual adjustments. Posted entries can only be reversed, never edited.",
    "icon": "edit",
    "columns": [
      "Voucher",
      "Date",
      "Narration",
      "Debit",
      "Credit"
    ],
    "rows": [
      [
        "JV-0058",
        "30 Nov",
        "Electricity – Kochi",
        "₹9,800",
        "₹9,800",
        "Draft"
      ],
      [
        "JV-0057",
        "28 Nov",
        "Depreciation – Nov",
        "₹2,800",
        "₹2,800",
        "Posted"
      ],
      [
        "JV-0056",
        "20 Nov",
        "Reverse JV-0054 (wrong ledger)",
        "₹4,500",
        "₹4,500",
        "Reversed"
      ],
      [
        "JV-0055",
        "15 Nov",
        "Salary accrual",
        "₹80,000",
        "₹80,000",
        "Posted"
      ]
    ],
    "kpis": [
      {
        "label": "Drafts",
        "value": "1"
      },
      {
        "label": "Posted this month",
        "value": "14"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New journal",
        "href": "/finance/ledgers",
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Open",
        "href": "/finance/ledgers"
      },
      {
        "label": "Post",
        "href": null
      },
      {
        "label": "Reverse",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/finance/cash-bank": {
    "module": "finance",
    "slug": "cash-bank",
    "title": "Cash & bank",
    "single": "Account",
    "description": "Cash in hand and every bank account, with live balances.",
    "icon": "bank",
    "columns": [
      "Account",
      "Type",
      "Ledger",
      "Balance",
      "Last entry"
    ],
    "rows": [
      [
        "Cash in hand",
        "Cash",
        "1100",
        "₹48,800",
        "30 Nov",
        "Active"
      ],
      [
        "HDFC Current A/c",
        "Bank",
        "1110",
        "₹6,12,000",
        "28 Nov",
        "Active"
      ],
      [
        "SBI Current A/c",
        "Bank",
        "1120",
        "₹2,82,000",
        "25 Nov",
        "Active"
      ],
      [
        "Federal Bank CA",
        "Bank",
        "1130",
        "₹0",
        "—",
        "Draft"
      ]
    ],
    "kpis": [
      {
        "label": "Total cash & bank",
        "value": "₹9,42,800"
      },
      {
        "label": "Unreconciled",
        "value": "4 items"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ Add bank account",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Open ledger",
        "href": "/finance/ledgers"
      },
      {
        "label": "Reconcile",
        "href": "/finance/bank-reconciliation"
      },
      {
        "label": "Transfer between accounts",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/finance/receipts-payments": {
    "module": "finance",
    "slug": "receipts-payments",
    "title": "Receipts & payments",
    "single": "Voucher",
    "description": "All money in and out, in one place.",
    "icon": "cash",
    "columns": [
      "Voucher",
      "Type",
      "Party / detail",
      "Date",
      "Amount",
      "Mode"
    ],
    "rows": [
      [
        "RCPT-0310",
        "Receipt",
        "Style Point",
        "29 Nov",
        "₹20,000",
        "NEFT",
        "Unallocated"
      ],
      [
        "PAY-0118",
        "Payment",
        "Denim Hub",
        "28 Nov",
        "₹48,000",
        "NEFT",
        "Allocated"
      ],
      [
        "CNT-021",
        "Contra",
        "Cash → HDFC",
        "25 Nov",
        "₹1,20,000",
        "Deposit",
        "Posted"
      ],
      [
        "PAY-0110",
        "Payment",
        "Kochi Properties",
        "05 Nov",
        "₹60,000",
        "NEFT",
        "Posted"
      ]
    ],
    "kpis": [
      {
        "label": "In this month",
        "value": "₹1,40,000"
      },
      {
        "label": "Out this month",
        "value": "₹1,58,000"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ Payment",
        "href": null,
        "primary": false
      },
      {
        "label": "+ Receipt",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Open voucher",
        "href": null
      },
      {
        "label": "Allocate",
        "href": null
      },
      {
        "label": "Print",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/finance/bank-reconciliation": {
    "module": "finance",
    "slug": "bank-reconciliation",
    "title": "Bank reconciliation",
    "single": "Entry",
    "description": "Match the bank statement with your books before closing the month.",
    "icon": "link",
    "columns": [
      "Date",
      "Particulars",
      "In books",
      "In statement",
      "Difference"
    ],
    "rows": [
      [
        "02 Nov",
        "RCPT-0290 · Style Point",
        "₹60,000",
        "₹60,000",
        "₹0",
        "Matched"
      ],
      [
        "20 Nov",
        "PAY-0112 · Tirupur Knits",
        "₹50,000",
        "—",
        "₹50,000",
        "Unmatched"
      ],
      [
        "25 Nov",
        "CNT-021 · Cash deposit",
        "₹1,20,000",
        "—",
        "₹1,20,000",
        "Unmatched"
      ],
      [
        "28 Nov",
        "PAY-0118 · Denim Hub",
        "₹48,000",
        "—",
        "₹48,000",
        "Unmatched"
      ],
      [
        "29 Nov",
        "Bank charges (statement only)",
        "—",
        "₹236",
        "₹236",
        "Unmatched"
      ]
    ],
    "kpis": [
      {
        "label": "Account",
        "value": "HDFC Current A/c"
      },
      {
        "label": "Book balance",
        "value": "₹6,12,000"
      },
      {
        "label": "Unmatched",
        "value": "4"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "Import statement",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Match",
        "href": null
      },
      {
        "label": "Create entry from statement",
        "href": null
      },
      {
        "label": "Mark as cleared",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/finance/expenses": {
    "module": "finance",
    "slug": "expenses",
    "title": "Expenses",
    "single": "Expense",
    "description": "Day-to-day costs with bills attached.",
    "icon": "receipt",
    "columns": [
      "Expense",
      "Category",
      "Date",
      "Paid from",
      "Amount"
    ],
    "rows": [
      [
        "EXP-0201",
        "Electricity",
        "30 Nov",
        "HDFC",
        "₹9,800",
        "Draft"
      ],
      [
        "EXP-0198",
        "Rent",
        "05 Nov",
        "HDFC",
        "₹60,000",
        "Posted"
      ],
      [
        "EXP-0197",
        "Courier",
        "04 Nov",
        "Cash",
        "₹1,450",
        "Posted"
      ],
      [
        "EXP-0195",
        "Staff tea & snacks",
        "02 Nov",
        "Cash",
        "₹2,300",
        "Posted"
      ]
    ],
    "kpis": [
      {
        "label": "This month",
        "value": "₹73,550"
      },
      {
        "label": "This year",
        "value": "₹17,94,800"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New expense",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Attach bill",
        "href": null
      },
      {
        "label": "Post",
        "href": null
      },
      {
        "label": "Print voucher",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/finance/statements": {
    "module": "finance",
    "slug": "statements",
    "title": "Financial statements",
    "single": "Statement",
    "description": "Profit & loss, balance sheet and cash flow for any period.",
    "icon": "chart",
    "columns": [
      "Statement",
      "Period",
      "Basis",
      "Key figure",
      "Last run"
    ],
    "rows": [
      [
        "Profit & loss",
        "Apr–Nov 2026",
        "Accrual",
        "Net profit ₹8,22,500",
        "Today",
        "Ready"
      ],
      [
        "Balance sheet",
        "As on 30 Nov",
        "Accrual",
        "Total ₹56,00,700",
        "Today",
        "Ready"
      ],
      [
        "Cash flow",
        "Apr–Nov 2026",
        "Indirect",
        "Net cash +₹1,84,000",
        "Today",
        "Ready"
      ],
      [
        "Trial balance",
        "As on 30 Nov",
        "Accrual",
        "₹1,22,21,900",
        "Today",
        "Ready"
      ]
    ],
    "kpis": [
      {
        "label": "Net profit (YTD)",
        "value": "₹8,22,500"
      },
      {
        "label": "Books balanced",
        "value": "Yes"
      }
    ],
    "extra": [],
    "actions": [],
    "rowActions": [
      {
        "label": "Open",
        "href": "/reports"
      },
      {
        "label": "Export Excel",
        "href": null
      },
      {
        "label": "Export PDF",
        "href": null
      },
      {
        "label": "Schedule monthly",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/finance/gst": {
    "module": "finance",
    "slug": "gst",
    "title": "GST & tax",
    "single": "Return",
    "description": "GST returns, due dates and tax payable.",
    "icon": "tax",
    "columns": [
      "Return",
      "Period",
      "Due date",
      "Tax payable",
      "Filed on"
    ],
    "rows": [
      [
        "GSTR-1",
        "Nov 2026",
        "11 Dec",
        "—",
        "—",
        "Pending"
      ],
      [
        "GSTR-3B",
        "Nov 2026",
        "20 Dec",
        "₹19,500",
        "—",
        "Pending"
      ],
      [
        "GSTR-1",
        "Oct 2026",
        "11 Nov",
        "—",
        "10 Nov",
        "Filed"
      ],
      [
        "GSTR-3B",
        "Oct 2026",
        "20 Nov",
        "₹17,200",
        "18 Nov",
        "Filed"
      ]
    ],
    "kpis": [
      {
        "label": "Output GST (Nov)",
        "value": "₹61,800"
      },
      {
        "label": "Input credit (Nov)",
        "value": "₹42,300"
      },
      {
        "label": "Net payable",
        "value": "₹19,500"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "Tax rates & HSN",
        "href": null,
        "primary": false
      }
    ],
    "rowActions": [
      {
        "label": "View summary",
        "href": "/reports"
      },
      {
        "label": "Export JSON for portal",
        "href": null
      },
      {
        "label": "Mark as filed",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/finance/period-close": {
    "module": "finance",
    "slug": "period-close",
    "title": "Period close",
    "single": "Check",
    "description": "Checks that must pass before November 2026 is locked.",
    "icon": "lock",
    "columns": [
      "Check",
      "Area",
      "Result",
      "Owner"
    ],
    "rows": [
      [
        "All journals balanced",
        "Finance",
        "₹1,22,21,900 both sides",
        "System",
        "Passed"
      ],
      [
        "Bank reconciled – HDFC",
        "Finance",
        "4 items open",
        "Accountant",
        "Failed"
      ],
      [
        "Receivables = customer ledgers",
        "Sales",
        "₹4,15,600",
        "System",
        "Passed"
      ],
      [
        "Stock = inventory ledger",
        "Inventory",
        "₹38,60,000",
        "System",
        "Passed"
      ],
      [
        "GRNs without bills",
        "Purchase",
        "1 (GRN-0062)",
        "Purchase manager",
        "Review"
      ],
      [
        "Draft documents left",
        "All",
        "3 drafts",
        "Branch manager",
        "Review"
      ]
    ],
    "kpis": [
      {
        "label": "Period",
        "value": "Nov 2026"
      },
      {
        "label": "Passed",
        "value": "3 of 6"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "Close Nov 2026",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Open the problem",
        "href": null
      },
      {
        "label": "Re-run check",
        "href": null
      }
    ],
    "flow": null,
    "note": "Closing locks the month. Reopening needs owner approval and is logged."
  },
  "/finance/assets": {
    "module": "finance",
    "slug": "assets",
    "title": "Fixed assets",
    "single": "Asset",
    "description": "Asset register with monthly depreciation.",
    "icon": "home",
    "columns": [
      "Asset",
      "Category",
      "Bought",
      "Cost",
      "Book value"
    ],
    "rows": [
      [
        "Display racks – Kochi",
        "Furniture",
        "Apr 2024",
        "₹1,80,000",
        "₹1,44,000",
        "Active"
      ],
      [
        "Billing counters (2)",
        "Furniture",
        "Apr 2024",
        "₹90,000",
        "₹72,000",
        "Active"
      ],
      [
        "POS terminals (3)",
        "Computers",
        "Jun 2025",
        "₹75,000",
        "₹56,000",
        "Active"
      ],
      [
        "Delivery van",
        "Vehicle",
        "Jan 2023",
        "₹6,50,000",
        "₹3,90,000",
        "Active"
      ]
    ],
    "kpis": [
      {
        "label": "Assets",
        "value": "6"
      },
      {
        "label": "Depreciation (Nov)",
        "value": "₹2,800"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New asset",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Depreciation schedule",
        "href": null
      },
      {
        "label": "Dispose / sell",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/studio/modules": {
    "module": "studio",
    "slug": "modules",
    "title": "Modules",
    "single": "Module",
    "description": "Turn modules on or off for this business, within the plan.",
    "icon": "puzzle",
    "columns": [
      "Module",
      "In plan",
      "Used by",
      "Needs"
    ],
    "rows": [
      [
        "Sales & POS",
        "Yes",
        "All 3 businesses",
        "Finance",
        "On"
      ],
      [
        "Purchase",
        "Yes",
        "All 3 businesses",
        "Inventory",
        "On"
      ],
      [
        "Inventory",
        "Yes",
        "All 3 businesses",
        "—",
        "On"
      ],
      [
        "Finance",
        "Required",
        "All 3 businesses",
        "—",
        "On"
      ],
      [
        "CRM & leads",
        "Add-on",
        "ABC Electronics",
        "Sales",
        "On"
      ],
      [
        "Manufacturing",
        "Not in plan",
        "—",
        "Inventory",
        "Off"
      ]
    ],
    "kpis": [
      {
        "label": "Modules on",
        "value": "7 of 8"
      },
      {
        "label": "Plan",
        "value": "Business"
      }
    ],
    "extra": [],
    "actions": [],
    "rowActions": [
      {
        "label": "Turn on / off",
        "href": null
      },
      {
        "label": "Module settings",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/studio/workflows": {
    "module": "studio",
    "slug": "workflows",
    "title": "Workflows & approvals",
    "single": "Workflow",
    "description": "Who approves what, in which order, and when it escalates.",
    "icon": "flow",
    "columns": [
      "Workflow",
      "Document",
      "Steps",
      "Approvers",
      "Version"
    ],
    "rows": [
      [
        "Discount above limit",
        "Sales invoice",
        "2",
        "Sales manager → Owner",
        "v3",
        "Published"
      ],
      [
        "Credit limit override",
        "Sales invoice",
        "1",
        "Sales manager",
        "v2",
        "Published"
      ],
      [
        "Purchase order approval",
        "Purchase order",
        "2",
        "Branch manager → Owner",
        "v4",
        "Published"
      ],
      [
        "Stock adjustment",
        "Adjustment",
        "1",
        "Warehouse manager",
        "v1",
        "Published"
      ],
      [
        "Expense above ₹25,000",
        "Expense",
        "1",
        "Owner",
        "v1",
        "Draft"
      ]
    ],
    "kpis": [
      {
        "label": "Published",
        "value": "4"
      },
      {
        "label": "Waiting approvals now",
        "value": "3"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New workflow",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Edit steps",
        "href": null
      },
      {
        "label": "Test with a sample",
        "href": null
      },
      {
        "label": "Publish new version",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/studio/report-builder": {
    "module": "studio",
    "slug": "report-builder",
    "title": "Report builder",
    "single": "Custom report",
    "description": "Build your own reports from safe data sets – no SQL.",
    "icon": "bars",
    "columns": [
      "Report",
      "Data set",
      "Created by",
      "Shared with",
      "Last run"
    ],
    "rows": [
      [
        "Size-wise sell-through",
        "Sales lines",
        "Anil Raj",
        "Managers",
        "Today",
        "Published"
      ],
      [
        "Supplier fill rate",
        "PO & GRN",
        "Admin",
        "Purchase team",
        "Yesterday",
        "Published"
      ],
      [
        "Margin by brand",
        "Sales + cost",
        "Fathima S",
        "Owner",
        "28 Nov",
        "Published"
      ],
      [
        "Dead stock 90 days",
        "Stock ledger",
        "Anil Raj",
        "Only me",
        "—",
        "Draft"
      ]
    ],
    "kpis": [
      {
        "label": "Custom reports",
        "value": "4"
      },
      {
        "label": "Scheduled",
        "value": "2"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New report",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Run",
        "href": "/reports"
      },
      {
        "label": "Edit columns & filters",
        "href": null
      },
      {
        "label": "Share",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/studio/templates": {
    "module": "studio",
    "slug": "templates",
    "title": "Print templates",
    "single": "Template",
    "description": "Layouts for invoices, receipts, quotations and barcode labels.",
    "icon": "print",
    "columns": [
      "Template",
      "Document",
      "Paper",
      "Version",
      "Default for"
    ],
    "rows": [
      [
        "GST tax invoice",
        "Sales invoice",
        "A4",
        "v5",
        "Wholesale",
        "Published"
      ],
      [
        "POS receipt",
        "POS invoice",
        "80 mm thermal",
        "v3",
        "Counters 1–3",
        "Published"
      ],
      [
        "Barcode label 50×25",
        "Item label",
        "Label roll",
        "v2",
        "All items",
        "Published"
      ],
      [
        "Quotation",
        "Quotation",
        "A4",
        "v1",
        "All",
        "Draft"
      ]
    ],
    "kpis": [
      {
        "label": "Templates",
        "value": "9"
      },
      {
        "label": "Printers set up",
        "value": "4"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New template",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Edit layout",
        "href": null
      },
      {
        "label": "Print a test",
        "href": null
      },
      {
        "label": "Set as default",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/studio/numbering": {
    "module": "studio",
    "slug": "numbering",
    "title": "Numbering series",
    "single": "Series",
    "description": "How document numbers are made, per branch and year.",
    "icon": "hash",
    "columns": [
      "Document",
      "Prefix",
      "Next number",
      "Resets",
      "Scope"
    ],
    "rows": [
      [
        "Sales invoice",
        "INV-KCH-",
        "0146",
        "Every FY",
        "Kochi Branch",
        "Active"
      ],
      [
        "POS invoice",
        "POS-C2-",
        "03812",
        "Every FY",
        "Counter 2",
        "Active"
      ],
      [
        "Purchase order",
        "PO-",
        "0088",
        "Never",
        "Company",
        "Active"
      ],
      [
        "Goods receipt",
        "GRN-",
        "0063",
        "Never",
        "Company",
        "Active"
      ],
      [
        "Journal",
        "JV-",
        "0059",
        "Every FY",
        "Company",
        "Active"
      ]
    ],
    "kpis": [
      {
        "label": "Series",
        "value": "22"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New series",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Edit prefix",
        "href": null
      },
      {
        "label": "Preview next number",
        "href": null
      }
    ],
    "flow": null,
    "note": "Numbers are never reused. Cancelled numbers stay in the register."
  },
  "/studio/roles": {
    "module": "studio",
    "slug": "roles",
    "title": "Roles & permissions",
    "single": "Role",
    "description": "What each role can view, create, approve and post – and for which branch.",
    "icon": "shield",
    "columns": [
      "Role",
      "Users",
      "Can approve",
      "Data scope",
      "MFA"
    ],
    "rows": [
      [
        "Owner",
        "1",
        "Everything",
        "All companies",
        "Required",
        "Active"
      ],
      [
        "Branch manager",
        "2",
        "Discounts, POs, adjustments",
        "Own branch",
        "Required",
        "Active"
      ],
      [
        "Accountant",
        "1",
        "Journals, period close",
        "Company",
        "Required",
        "Active"
      ],
      [
        "Cashier",
        "3",
        "—",
        "Own counter",
        "Optional",
        "Active"
      ],
      [
        "Auditor (read-only)",
        "1",
        "—",
        "Company",
        "Required",
        "Active"
      ]
    ],
    "kpis": [
      {
        "label": "Roles",
        "value": "12"
      },
      {
        "label": "Sensitive permissions",
        "value": "9"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New role",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Edit permissions",
        "href": null
      },
      {
        "label": "View users",
        "href": null
      },
      {
        "label": "Duplicate role",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/studio/users": {
    "module": "studio",
    "slug": "users",
    "title": "Users & invitations",
    "single": "User",
    "description": "Staff logins, their role and branch access.",
    "icon": "user",
    "columns": [
      "User",
      "Email",
      "Role",
      "Branch",
      "Last login"
    ],
    "rows": [
      [
        "Anil Raj",
        "anil@abcretail.in",
        "Branch manager",
        "Kochi",
        "Today 09:01",
        "Active"
      ],
      [
        "Meera K",
        "meera@abcretail.in",
        "Sales staff",
        "Kochi",
        "Today 08:55",
        "Active"
      ],
      [
        "Ravi P",
        "ravi@abcretail.in",
        "Warehouse staff",
        "Main Warehouse",
        "Yesterday",
        "Active"
      ],
      [
        "Fathima S",
        "fathima@abcretail.in",
        "Accountant",
        "All",
        "Today 10:12",
        "Active"
      ],
      [
        "New cashier",
        "cashier2@abcretail.in",
        "Cashier",
        "Kochi",
        "—",
        "Invited"
      ]
    ],
    "kpis": [
      {
        "label": "Users",
        "value": "8 of 15"
      },
      {
        "label": "Invites pending",
        "value": "1"
      },
      {
        "label": "MFA on",
        "value": "7"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ Invite user",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Change role",
        "href": null
      },
      {
        "label": "Reset MFA",
        "href": null
      },
      {
        "label": "Deactivate",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/platform/plans": {
    "module": "platform",
    "slug": "plans",
    "title": "Plans & pricing",
    "single": "Plan",
    "description": "Annual plans, their limits and which modules they include.",
    "icon": "tag",
    "columns": [
      "Plan",
      "Price / year",
      "Users",
      "Branches",
      "Modules",
      "Companies"
    ],
    "rows": [
      [
        "Starter",
        "₹18,000",
        "3",
        "1",
        "6 modules",
        "70",
        "Active"
      ],
      [
        "Business",
        "₹48,000",
        "15",
        "3",
        "10 modules",
        "48",
        "Active"
      ],
      [
        "Enterprise",
        "₹1,20,000",
        "Unlimited",
        "Unlimited",
        "All + API",
        "10",
        "Active"
      ],
      [
        "Business 2025",
        "₹42,000",
        "15",
        "3",
        "9 modules",
        "0",
        "Archived"
      ]
    ],
    "kpis": [
      {
        "label": "Plans on sale",
        "value": "3"
      },
      {
        "label": "ARR",
        "value": "₹47,64,000"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New plan",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Edit price & limits",
        "href": null
      },
      {
        "label": "Choose modules",
        "href": null
      },
      {
        "label": "Archive plan",
        "href": null
      }
    ],
    "flow": null,
    "note": "Price changes apply at each company’s next renewal."
  },
  "/platform/packages": {
    "module": "platform",
    "slug": "packages",
    "title": "Industry packages",
    "single": "Package",
    "description": "Industry add-ons companies can install on top of the core.",
    "icon": "box",
    "columns": [
      "Package",
      "Version",
      "Adds",
      "Companies"
    ],
    "rows": [
      [
        "Clothing & apparel",
        "v1.2",
        "Size × colour, size charts, cartons",
        "96",
        "Published"
      ],
      [
        "Electronics",
        "v1.0",
        "Serial / IMEI, warranty, RMA",
        "24",
        "Published"
      ],
      [
        "Grocery",
        "v1.0",
        "Batch, expiry, FEFO, weight",
        "18",
        "Published"
      ],
      [
        "Pharmacy",
        "v0.3",
        "Batch, scheduled drugs",
        "0",
        "Draft"
      ]
    ],
    "kpis": [
      {
        "label": "Published",
        "value": "3"
      },
      {
        "label": "In development",
        "value": "1"
      }
    ],
    "extra": [],
    "actions": [
      {
        "label": "+ New package",
        "href": null,
        "primary": true
      }
    ],
    "rowActions": [
      {
        "label": "Release new version",
        "href": null
      },
      {
        "label": "See companies using it",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  },
  "/platform/support": {
    "module": "platform",
    "slug": "support",
    "title": "Support access",
    "single": "Access",
    "description": "Time-limited access to a company’s data, only with a reason, always logged.",
    "icon": "shield",
    "columns": [
      "Ticket",
      "Company",
      "Asked by",
      "Access",
      "Ends"
    ],
    "rows": [
      [
        "SUP-1183",
        "Smart Mobiles Thrissur",
        "Rahul",
        "Requested",
        "—",
        "Pending"
      ],
      [
        "SUP-1182",
        "Green Basket Mart",
        "Accounts team",
        "Read-only · 1 h",
        "14:30 today",
        "Active"
      ],
      [
        "SUP-1181",
        "ABC Retail Group",
        "Anil Raj",
        "Read-only · 1 h",
        "11:05 today",
        "Ended"
      ],
      [
        "SUP-1179",
        "Malabar Silks",
        "Owner",
        "Edit · 30 min",
        "28 Nov",
        "Ended"
      ]
    ],
    "kpis": [
      {
        "label": "Open now",
        "value": "1"
      },
      {
        "label": "This month",
        "value": "23"
      }
    ],
    "extra": [],
    "actions": [],
    "rowActions": [
      {
        "label": "Approve access",
        "href": null
      },
      {
        "label": "End now",
        "href": null
      },
      {
        "label": "View audit log",
        "href": null
      }
    ],
    "flow": null,
    "note": "The company owner is notified every time support opens their data."
  },
  "/platform/health": {
    "module": "platform",
    "slug": "health",
    "title": "Platform health",
    "single": "Service",
    "description": "Uptime, speed, jobs and backups across the platform.",
    "icon": "pulse",
    "columns": [
      "Service",
      "Region",
      "Uptime 30 days",
      "Speed / load",
      "Last incident"
    ],
    "rows": [
      [
        "Web app",
        "Mumbai",
        "99.98%",
        "320 ms",
        "12 Nov",
        "Healthy"
      ],
      [
        "API",
        "Mumbai",
        "99.97%",
        "180 ms",
        "12 Nov",
        "Healthy"
      ],
      [
        "Background jobs",
        "Mumbai",
        "99.90%",
        "Queue 14",
        "Today 09:40",
        "Degraded"
      ],
      [
        "Database",
        "Mumbai + backup",
        "99.99%",
        "8 ms",
        "—",
        "Healthy"
      ],
      [
        "Backups",
        "Hyderabad",
        "Last 02:00 today",
        "Restore tested 25 Nov",
        "—",
        "Healthy"
      ]
    ],
    "kpis": [
      {
        "label": "Overall",
        "value": "99.97%"
      },
      {
        "label": "Open incidents",
        "value": "1"
      }
    ],
    "extra": [],
    "actions": [],
    "rowActions": [
      {
        "label": "View metrics",
        "href": null
      },
      {
        "label": "Open incident",
        "href": null
      },
      {
        "label": "Run restore test",
        "href": null
      }
    ],
    "flow": null,
    "note": "Every change here is recorded in the audit trail."
  }
};
