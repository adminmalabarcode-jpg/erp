"""SaaS tenant and organisation hierarchy: Tenant → Company → Branch → Warehouse (plan §3.1)."""

import uuid
from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import Boolean, Date, DateTime, Integer, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from migrations.snapshot_0001.base import Base, Rate, TenantScoped, new_id, tfk


class Tenant(Base):
    """Customer account boundary. Not tenant-scoped itself (the platform console manages it)."""

    __tablename__ = "tenants"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=new_id)
    slug: Mapped[str] = mapped_column(String(63), unique=True)
    name: Mapped[str] = mapped_column(String(200))
    status: Mapped[str] = mapped_column(String(20), default="active")  # trial|active|past_due|suspended|cancelled
    plan: Mapped[str] = mapped_column(String(30), default="business")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Company(TenantScoped, Base):
    __tablename__ = "companies"
    legal_name: Mapped[str] = mapped_column(String(200))
    gstin: Mapped[str | None] = mapped_column(String(15))
    state_code: Mapped[str] = mapped_column(String(2), default="32")
    base_currency: Mapped[str] = mapped_column(String(3), default="INR")
    max_discount_pct: Mapped[Decimal] = mapped_column(Rate, default=Decimal("10"))


class Branch(TenantScoped, Base):
    __tablename__ = "branches"
    __extra_args__ = (tfk("company_id", "companies"), UniqueConstraint("tenant_id", "code"))
    company_id: Mapped[uuid.UUID]
    code: Mapped[str] = mapped_column(String(10))
    name: Mapped[str] = mapped_column(String(100))


class Warehouse(TenantScoped, Base):
    __tablename__ = "warehouses"
    __extra_args__ = (tfk("branch_id", "branches"), UniqueConstraint("tenant_id", "code"))
    branch_id: Mapped[uuid.UUID]
    code: Mapped[str] = mapped_column(String(10))
    name: Mapped[str] = mapped_column(String(100))
    allow_negative: Mapped[bool] = mapped_column(Boolean, default=False)


class FiscalPeriod(TenantScoped, Base):
    __tablename__ = "fiscal_periods"
    __extra_args__ = (tfk("company_id", "companies"), UniqueConstraint("tenant_id", "company_id", "starts_on"))
    company_id: Mapped[uuid.UUID]
    starts_on: Mapped[date] = mapped_column(Date)
    ends_on: Mapped[date] = mapped_column(Date)
    status: Mapped[str] = mapped_column(String(10), default="open")  # open|closed


class DocumentSequence(TenantScoped, Base):
    """Concurrency-safe document numbers; rows are locked FOR UPDATE when a number is taken (plan §9.3)."""

    __tablename__ = "document_sequences"
    __extra_args__ = (tfk("company_id", "companies"), UniqueConstraint("tenant_id", "company_id", "doc_type"))
    company_id: Mapped[uuid.UUID]
    doc_type: Mapped[str] = mapped_column(String(30))
    prefix: Mapped[str] = mapped_column(String(20))
    next_number: Mapped[int] = mapped_column(Integer, default=1)
    pad: Mapped[int] = mapped_column(Integer, default=4)
