"""Users and roles (plan §4). Permissions are action keys such as 'sales.post' or 'sales.credit_override'."""

import uuid
from datetime import datetime

from sqlalchemy import DateTime, String, UniqueConstraint
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import Mapped, mapped_column

from migrations.snapshot_0001.base import Base, TenantScoped, tfk


class Role(TenantScoped, Base):
    __tablename__ = "roles"
    __extra_args__ = (UniqueConstraint("tenant_id", "code"),)
    code: Mapped[str] = mapped_column(String(40))
    name: Mapped[str] = mapped_column(String(100))
    permissions: Mapped[list[str]] = mapped_column(ARRAY(String(60)), default=list)


class User(TenantScoped, Base):
    __tablename__ = "users"
    __extra_args__ = (tfk("role_id", "roles"), UniqueConstraint("tenant_id", "email"))
    email: Mapped[str] = mapped_column(String(254))
    name: Mapped[str] = mapped_column(String(120))
    password_hash: Mapped[str] = mapped_column(String(255))
    status: Mapped[str] = mapped_column(String(20), default="active")
    role_id: Mapped[uuid.UUID]
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
