"""Shared posting helpers: document numbers, open periods, audit trail."""

import uuid
from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.deps import Ctx
from app.core.errors import Invalid
from app.models import AuditLog, DocumentSequence, FiscalPeriod

DEFAULT_PREFIX = {"sales_invoice": "INV-", "goods_receipt": "GRN-", "journal": "JV-", "receipt": "RCPT-"}


def next_number(db: Session, tenant_id: uuid.UUID, company_id: uuid.UUID, doc_type: str) -> str:
    """Take the next number for a document type. The sequence row is locked, so two cashiers never get the same number."""
    seq = db.scalars(
        select(DocumentSequence).where(DocumentSequence.company_id == company_id, DocumentSequence.doc_type == doc_type).with_for_update()
    ).one_or_none()
    if seq is None:
        seq = DocumentSequence(tenant_id=tenant_id, company_id=company_id, doc_type=doc_type, prefix=DEFAULT_PREFIX.get(doc_type, doc_type.upper() + "-"), next_number=1, pad=4)
        db.add(seq)
        db.flush()
    number = f"{seq.prefix}{str(seq.next_number).zfill(seq.pad)}"
    seq.next_number += 1
    return number


def ensure_open_period(db: Session, company_id: uuid.UUID, on: date) -> None:
    period = db.scalars(
        select(FiscalPeriod).where(FiscalPeriod.company_id == company_id, FiscalPeriod.starts_on <= on, FiscalPeriod.ends_on >= on)
    ).one_or_none()
    if period is None:
        raise Invalid("NO_PERIOD", f"No accounting period covers {on.isoformat()}", {"date": "Outside any accounting period"})
    if period.status != "open":
        raise Invalid("PERIOD_CLOSED", f"The period containing {on.isoformat()} is closed", {"date": "Period is closed"})


def audit(ctx: Ctx, action: str, entity_type: str, entity_id: uuid.UUID | None, summary: str) -> None:
    ctx.db.add(AuditLog(tenant_id=ctx.tenant_id, actor_id=ctx.user.id, action=action, entity_type=entity_type, entity_id=entity_id, summary=summary[:300]))
