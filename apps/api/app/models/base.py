"""Declarative base and tenant-aware building blocks (plan §3.2, §9.2)."""

import uuid
from datetime import datetime
from decimal import Decimal

from sqlalchemy import DateTime, ForeignKey, ForeignKeyConstraint, MetaData, Numeric, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import DeclarativeBase, Mapped, declared_attr, mapped_column

NAMING = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_N_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_N_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}

Money = Numeric(14, 2)
Qty = Numeric(14, 3)
Cost = Numeric(14, 4)
Rate = Numeric(5, 2)


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=NAMING)
    type_annotation_map = {Decimal: Money, uuid.UUID: UUID(as_uuid=True)}


def new_id() -> uuid.UUID:
    return uuid.uuid4()


class TenantScoped:
    """Every tenant-owned row carries tenant_id; RLS limits reads/writes to the current tenant.

    (tenant_id, id) is unique so children can use tenant-aware composite foreign keys –
    a row can never point at another tenant's row, even with a guessed UUID.
    """

    __tenant_scoped__ = True

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=new_id)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    @declared_attr
    def tenant_id(cls) -> Mapped[uuid.UUID]:
        return mapped_column(ForeignKey("tenants.id"), index=True, nullable=False)

    @declared_attr.directive
    def __table_args__(cls):
        own = getattr(cls, "__extra_args__", ())
        return (UniqueConstraint("tenant_id", "id", name=f"uq_{cls.__tablename__}_tenant_id_id"), *own)


def tfk(column: str, target: str, name: str | None = None) -> ForeignKeyConstraint:
    """Tenant-aware foreign key: (tenant_id, column) → target(tenant_id, id)."""
    return ForeignKeyConstraint(["tenant_id", column], [f"{target}.tenant_id", f"{target}.id"], name=name or f"fk_{column}_{target}")
