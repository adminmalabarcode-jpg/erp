"""Master data: units, items with size/colour variants and barcodes, packing units, parties (plan §5.4, §24)."""

import uuid
from decimal import Decimal

from sqlalchemy import Index, Integer, String, UniqueConstraint, text
from sqlalchemy.orm import Mapped, mapped_column

from migrations.snapshot_0001.base import Base, Money, Qty, Rate, TenantScoped, tfk


class Unit(TenantScoped, Base):
    __tablename__ = "units"
    __extra_args__ = (UniqueConstraint("tenant_id", "code"),)
    code: Mapped[str] = mapped_column(String(10))
    name: Mapped[str] = mapped_column(String(50))
    decimals: Mapped[int] = mapped_column(Integer, default=0)


class Item(TenantScoped, Base):
    __tablename__ = "items"
    __extra_args__ = (tfk("base_unit_id", "units"), UniqueConstraint("tenant_id", "code"))
    code: Mapped[str] = mapped_column(String(30))
    name: Mapped[str] = mapped_column(String(160))
    category: Mapped[str | None] = mapped_column(String(80))
    brand: Mapped[str | None] = mapped_column(String(80))
    hsn: Mapped[str | None] = mapped_column(String(8))
    tax_rate: Mapped[Decimal] = mapped_column(Rate, default=Decimal("5"))
    base_unit_id: Mapped[uuid.UUID]
    mrp: Mapped[Decimal] = mapped_column(Money, default=Decimal("0"))
    wholesale_price: Mapped[Decimal | None] = mapped_column(Money)
    status: Mapped[str] = mapped_column(String(10), default="active")


class ItemVariant(TenantScoped, Base):
    """One SKU per size × colour. Each has its own barcode (unique within the tenant)."""

    __tablename__ = "item_variants"
    __extra_args__ = (
        tfk("item_id", "items"),
        UniqueConstraint("tenant_id", "sku"),
        Index("uq_item_variants_tenant_barcode", "tenant_id", "barcode", unique=True, postgresql_where=text("barcode is not null")),
    )
    item_id: Mapped[uuid.UUID]
    sku: Mapped[str] = mapped_column(String(40))
    size: Mapped[str | None] = mapped_column(String(20))
    colour: Mapped[str | None] = mapped_column(String(30))
    barcode: Mapped[str | None] = mapped_column(String(32))


class ItemUnit(TenantScoped, Base):
    """Packing units for an item: 1 Box = 6 Pcs, 1 Carton = 24 Pcs. Optional barcode per pack."""

    __tablename__ = "item_units"
    __extra_args__ = (
        tfk("item_id", "items"),
        tfk("unit_id", "units"),
        UniqueConstraint("tenant_id", "item_id", "unit_id"),
        Index("uq_item_units_tenant_barcode", "tenant_id", "barcode", unique=True, postgresql_where=text("barcode is not null")),
    )
    item_id: Mapped[uuid.UUID]
    unit_id: Mapped[uuid.UUID]
    factor: Mapped[Decimal] = mapped_column(Qty)
    barcode: Mapped[str | None] = mapped_column(String(32))


class Party(TenantScoped, Base):
    """Customer and/or supplier. One party can be both; balances come from the ledger, never stored here."""

    __tablename__ = "parties"
    __extra_args__ = (UniqueConstraint("tenant_id", "code"),)
    code: Mapped[str] = mapped_column(String(20))
    name: Mapped[str] = mapped_column(String(160))
    kind: Mapped[str] = mapped_column(String(10))  # customer|supplier|both
    gstin: Mapped[str | None] = mapped_column(String(15))
    state_code: Mapped[str | None] = mapped_column(String(2))
    phone: Mapped[str | None] = mapped_column(String(20))
    credit_limit: Mapped[Decimal | None] = mapped_column(Money)
    payment_terms_days: Mapped[int] = mapped_column(Integer, default=0)
