"""Database engine and per-request sessions with tenant context for row-level security (plan §3.2)."""

import uuid
from collections.abc import Iterator

from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import get_settings

engine = create_engine(get_settings().database_url, pool_pre_ping=True, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def set_tenant(session: Session, tenant_id: uuid.UUID | str | None) -> None:
    """Scope the current transaction to one tenant. RLS policies read app.tenant_id; without it no tenant rows are visible."""
    session.execute(text("select set_config('app.tenant_id', :t, true)"), {"t": str(tenant_id) if tenant_id else ""})


def get_session() -> Iterator[Session]:
    """One transaction per request: committed on success, rolled back on any error."""
    session = SessionLocal()
    try:
        with session.begin():
            yield session
    finally:
        session.close()
