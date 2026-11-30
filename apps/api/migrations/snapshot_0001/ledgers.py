"""Immutable ledgers: stock movements and journals (plan §9.2, §10). Balances are projections of these."""

import uuid
from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import Boolean, CheckConstraint, Date, DateTime, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from migrations.snapshot_0001.base import Base, Cost, Money, Qty, TenantScoped, tfk


class StockBalance(TenantScoped, Base):
    __tablename__ = "stock_balances"
    __extra_args__ = (tfk("warehouse_id", "warehouses"), tfk("variant_id", "item_variants"), UniqueConstraint("tenant_id", "warehouse_id", "variant_id"))
    warehouse_id: Mapped[uuid.UUID]
    variant_id: Mapped[uuid.UUID]
    on_hand: Mapped[Decimal] = mapped_column(Qty, default=Decimal("0"))
    reserved: Mapped[Decimal] = mapped_column(Qty, default=Decimal("0"))
    avg_cost: Mapped[Decimal] = mapped_column(Cost, default=Decimal("0"))


class StockMovement(TenantScoped, Base):
    """Source of truth for stock. Never updated or deleted (enforced by a database trigger)."""

    __tablename__ = "stock_movements"
    __extra_args__ = (tfk("warehouse_id", "warehouses"), tfk("variant_id", "item_variants"))
    warehouse_id: Mapped[uuid.UUID]
    variant_id: Mapped[uuid.UUID]
    moved_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    quantity: Mapped[Decimal] = mapped_column(Qty)  # + in, − out, base units
    unit_cost: Mapped[Decimal] = mapped_column(Cost)
    source_type: Mapped[str] = mapped_column(String(30))
    source_id: Mapped[uuid.UUID]
    source_no: Mapped[str] = mapped_column(String(40))


class Account(TenantScoped, Base):
    __tablename__ = "accounts"
    __extra_args__ = (tfk("company_id", "companies"), UniqueConstraint("tenant_id", "company_id", "code"), UniqueConstraint("tenant_id", "company_id", "system_key"))
    company_id: Mapped[uuid.UUID]
    code: Mapped[str] = mapped_column(String(10))
    name: Mapped[str] = mapped_column(String(120))
    kind: Mapped[str] = mapped_column(String(10))  # asset|liability|equity|income|expense
    group_name: Mapped[str | None] = mapped_column(String(80))
    # Accounts the posting engine needs: AR, AP, SALES, OUTPUT_GST, INPUT_GST, INVENTORY, COGS, CASH, BANK, GRNI, STOCK_ADJ
    system_key: Mapped[str | None] = mapped_column(String(20))
    is_control: Mapped[bool] = mapped_column(Boolean, default=False)
    allow_manual: Mapped[bool] = mapped_column(Boolean, default=True)


class JournalEntry(TenantScoped, Base):
    __tablename__ = "journal_entries"
    __extra_args__ = (tfk("company_id", "companies"), UniqueConstraint("tenant_id", "company_id", "number"))
    company_id: Mapped[uuid.UUID]
    number: Mapped[str] = mapped_column(String(30))
    entry_date: Mapped[date] = mapped_column(Date)
    narration: Mapped[str] = mapped_column(String(300))
    source_type: Mapped[str] = mapped_column(String(30))  # sales_invoice|goods_receipt|receipt|manual|reversal
    source_id: Mapped[uuid.UUID | None]
    status: Mapped[str] = mapped_column(String(10), default="posted")  # posted|reversed
    reversal_of_id: Mapped[uuid.UUID | None]
    created_by: Mapped[uuid.UUID | None]


class JournalLine(TenantScoped, Base):
    """Never updated or deleted (database trigger). Corrections are reversal entries."""

    __tablename__ = "journal_lines"
    __extra_args__ = (
        tfk("entry_id", "journal_entries"),
        tfk("account_id", "accounts"),
        tfk("party_id", "parties"),
        CheckConstraint("debit >= 0 and credit >= 0 and (debit = 0 or credit = 0) and debit + credit > 0", name="one_sided_positive"),
    )
    entry_id: Mapped[uuid.UUID]
    account_id: Mapped[uuid.UUID]
    party_id: Mapped[uuid.UUID | None]
    debit: Mapped[Decimal] = mapped_column(Money, default=Decimal("0"))
    credit: Mapped[Decimal] = mapped_column(Money, default=Decimal("0"))
