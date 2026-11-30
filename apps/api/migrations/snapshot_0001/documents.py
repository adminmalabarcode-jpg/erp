"""Business documents: sales invoices and goods receipts (plan §8.6–8.7). Draft → (approval) → Posted."""

import uuid
from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import Boolean, Date, DateTime, Integer, String, UniqueConstraint
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import Mapped, mapped_column

from migrations.snapshot_0001.base import Base, Cost, Money, Qty, Rate, TenantScoped, tfk


class SalesInvoice(TenantScoped, Base):
    __tablename__ = "sales_invoices"
    __extra_args__ = (
        tfk("company_id", "companies"),
        tfk("branch_id", "branches"),
        tfk("warehouse_id", "warehouses"),
        tfk("customer_id", "parties"),
        UniqueConstraint("tenant_id", "company_id", "number"),
        UniqueConstraint("tenant_id", "client_ref"),
    )
    company_id: Mapped[uuid.UUID]
    branch_id: Mapped[uuid.UUID]
    warehouse_id: Mapped[uuid.UUID]
    customer_id: Mapped[uuid.UUID | None]  # None = walk-in customer
    number: Mapped[str | None] = mapped_column(String(30))  # given when posted
    client_ref: Mapped[str | None] = mapped_column(String(64))  # idempotency key from POS / retries
    invoice_date: Mapped[date] = mapped_column(Date)
    due_date: Mapped[date | None] = mapped_column(Date)
    status: Mapped[str] = mapped_column(String(20), default="draft")  # draft|pending_approval|approved|posted|cancelled
    payment_mode: Mapped[str] = mapped_column(String(10), default="credit")  # credit|cash|upi|card
    prices_include_tax: Mapped[bool] = mapped_column(Boolean, default=False)
    inter_state: Mapped[bool] = mapped_column(Boolean, default=False)
    taxable_total: Mapped[Decimal] = mapped_column(Money, default=Decimal("0"))
    cgst_total: Mapped[Decimal] = mapped_column(Money, default=Decimal("0"))
    sgst_total: Mapped[Decimal] = mapped_column(Money, default=Decimal("0"))
    igst_total: Mapped[Decimal] = mapped_column(Money, default=Decimal("0"))
    grand_total: Mapped[Decimal] = mapped_column(Money, default=Decimal("0"))
    cost_total: Mapped[Decimal] = mapped_column(Money, default=Decimal("0"))
    approval_reasons: Mapped[list[str]] = mapped_column(ARRAY(String(200)), default=list)
    created_by: Mapped[uuid.UUID | None]
    approved_by: Mapped[uuid.UUID | None]
    posted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    journal_entry_id: Mapped[uuid.UUID | None]


class SalesInvoiceLine(TenantScoped, Base):
    __tablename__ = "sales_invoice_lines"
    __extra_args__ = (tfk("invoice_id", "sales_invoices"), tfk("variant_id", "item_variants"), tfk("unit_id", "units"))
    invoice_id: Mapped[uuid.UUID]
    line_no: Mapped[int] = mapped_column(Integer)
    variant_id: Mapped[uuid.UUID]
    unit_id: Mapped[uuid.UUID]
    factor: Mapped[Decimal] = mapped_column(Qty)  # base units per sold unit
    quantity: Mapped[Decimal] = mapped_column(Qty)
    rate: Mapped[Decimal] = mapped_column(Money)
    discount_pct: Mapped[Decimal] = mapped_column(Rate, default=Decimal("0"))
    tax_rate: Mapped[Decimal] = mapped_column(Rate)
    taxable: Mapped[Decimal] = mapped_column(Money)
    cgst: Mapped[Decimal] = mapped_column(Money)
    sgst: Mapped[Decimal] = mapped_column(Money)
    igst: Mapped[Decimal] = mapped_column(Money)
    total: Mapped[Decimal] = mapped_column(Money)
    unit_cost: Mapped[Decimal | None] = mapped_column(Cost)  # average cost per base unit at posting


class GoodsReceipt(TenantScoped, Base):
    __tablename__ = "goods_receipts"
    __extra_args__ = (
        tfk("company_id", "companies"),
        tfk("warehouse_id", "warehouses"),
        tfk("supplier_id", "parties"),
        UniqueConstraint("tenant_id", "company_id", "number"),
    )
    company_id: Mapped[uuid.UUID]
    warehouse_id: Mapped[uuid.UUID]
    supplier_id: Mapped[uuid.UUID]
    number: Mapped[str | None] = mapped_column(String(30))
    receipt_date: Mapped[date] = mapped_column(Date)
    supplier_ref: Mapped[str | None] = mapped_column(String(40))
    status: Mapped[str] = mapped_column(String(10), default="draft")  # draft|posted
    total_cost: Mapped[Decimal] = mapped_column(Money, default=Decimal("0"))
    created_by: Mapped[uuid.UUID | None]
    posted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    journal_entry_id: Mapped[uuid.UUID | None]


class GoodsReceiptLine(TenantScoped, Base):
    __tablename__ = "goods_receipt_lines"
    __extra_args__ = (tfk("grn_id", "goods_receipts"), tfk("variant_id", "item_variants"), tfk("unit_id", "units"))
    grn_id: Mapped[uuid.UUID]
    line_no: Mapped[int] = mapped_column(Integer)
    variant_id: Mapped[uuid.UUID]
    unit_id: Mapped[uuid.UUID]
    factor: Mapped[Decimal] = mapped_column(Qty)
    quantity: Mapped[Decimal] = mapped_column(Qty)  # accepted, in the received unit
    rejected_qty: Mapped[Decimal] = mapped_column(Qty, default=Decimal("0"))
    unit_cost: Mapped[Decimal] = mapped_column(Cost)  # per received unit, before tax
    line_cost: Mapped[Decimal] = mapped_column(Money)


class AuditLog(TenantScoped, Base):
    """Who did what (plan §16.2). Inserted by services; never updated."""

    __tablename__ = "audit_logs"
    actor_id: Mapped[uuid.UUID | None]
    action: Mapped[str] = mapped_column(String(60))
    entity_type: Mapped[str] = mapped_column(String(40))
    entity_id: Mapped[uuid.UUID | None]
    summary: Mapped[str] = mapped_column(String(300))
