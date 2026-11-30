"""Frozen copy of the ORM models exactly as migration 0001 created them. Never edit: 0001 must always build the same schema."""

from migrations.snapshot_0001.base import Base
from migrations.snapshot_0001.documents import AuditLog, GoodsReceipt, GoodsReceiptLine, SalesInvoice, SalesInvoiceLine
from migrations.snapshot_0001.identity import Role, User
from migrations.snapshot_0001.ledgers import Account, JournalEntry, JournalLine, StockBalance, StockMovement
from migrations.snapshot_0001.master import Item, ItemUnit, ItemVariant, Party, Unit
from migrations.snapshot_0001.org import Branch, Company, DocumentSequence, FiscalPeriod, Tenant, Warehouse

TENANT_TABLES = [t.name for t in Base.metadata.sorted_tables if t.name != "tenants"]

__all__ = [
    "Account", "AuditLog", "Base", "Branch", "Company", "DocumentSequence", "FiscalPeriod", "GoodsReceipt",
    "GoodsReceiptLine", "Item", "ItemUnit", "ItemVariant", "JournalEntry", "JournalLine", "Party", "Role",
    "SalesInvoice", "SalesInvoiceLine", "StockBalance", "StockMovement", "Tenant", "TENANT_TABLES", "Unit",
    "User", "Warehouse",
]
