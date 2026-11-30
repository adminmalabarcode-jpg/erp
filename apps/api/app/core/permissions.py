"""Permission catalogue (plan §4.2). Roles hold a list of these keys; '*' means everything."""

PERMISSIONS = {
    "items.view", "items.edit", "items.import",
    "parties.view", "parties.edit",
    "inventory.view",
    "sales.view", "sales.create", "sales.post", "sales.approve", "sales.credit_override", "sales.discount_override",
    "purchase.view", "purchase.create", "purchase.post",
    "finance.view", "finance.journal", "finance.post",
    "reports.view",
}

DEFAULT_ROLES = {
    "owner": ("Owner", ["*"]),
    "branch_manager": ("Branch manager", sorted(PERMISSIONS - {"finance.journal"})),
    "accountant": ("Accountant", ["finance.view", "finance.journal", "finance.post", "parties.view", "sales.view", "purchase.view", "reports.view", "inventory.view", "items.view"]),
    "cashier": ("Cashier", ["items.view", "parties.view", "inventory.view", "sales.view", "sales.create", "sales.post"]),
    "warehouse": ("Warehouse staff", ["items.view", "inventory.view", "purchase.view", "purchase.create", "purchase.post"]),
    "auditor": ("Auditor (read-only)", ["items.view", "parties.view", "inventory.view", "sales.view", "purchase.view", "finance.view", "reports.view"]),
}


def allowed(granted: list[str], permission: str) -> bool:
    return "*" in granted or permission in granted
