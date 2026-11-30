"""Double-entry journal posting (plan §10). Every journal balances; posted lines are immutable."""

import uuid
from dataclasses import dataclass
from datetime import date
from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.deps import Ctx
from app.core.errors import Invalid
from app.domain.calc import money
from app.models import Account, JournalEntry, JournalLine
from app.services.common import ensure_open_period, next_number


@dataclass
class Leg:
    account_id: uuid.UUID
    debit: Decimal = Decimal("0")
    credit: Decimal = Decimal("0")
    party_id: uuid.UUID | None = None


def account_by_key(db: Session, company_id: uuid.UUID, key: str) -> Account:
    acc = db.scalars(select(Account).where(Account.company_id == company_id, Account.system_key == key)).one_or_none()
    if acc is None:
        raise Invalid("ACCOUNT_MAPPING_MISSING", f"No account is mapped for {key}. Set it in the chart of accounts.")
    return acc


def post_journal(ctx: Ctx, *, company_id: uuid.UUID, on: date, narration: str, source_type: str, source_id: uuid.UUID | None, legs: list[Leg]) -> JournalEntry:
    db = ctx.db
    legs = [Leg(l.account_id, money(l.debit), money(l.credit), l.party_id) for l in legs if money(l.debit) or money(l.credit)]
    if len(legs) < 2:
        raise Invalid("JOURNAL_TOO_SHORT", "A journal needs at least one debit and one credit")
    dr = sum((l.debit for l in legs), Decimal("0"))
    cr = sum((l.credit for l in legs), Decimal("0"))
    if dr != cr:
        raise Invalid("JOURNAL_NOT_BALANCED", f"Debits ({dr}) must equal credits ({cr})")
    ensure_open_period(db, company_id, on)
    ids = {l.account_id for l in legs}
    found = db.scalar(select(func.count()).select_from(Account).where(Account.id.in_(ids), Account.company_id == company_id))
    if found != len(ids):
        raise Invalid("UNKNOWN_ACCOUNT", "One or more accounts do not belong to this company")
    entry = JournalEntry(
        tenant_id=ctx.tenant_id, company_id=company_id, number=next_number(db, ctx.tenant_id, company_id, "journal"),
        entry_date=on, narration=narration[:300], source_type=source_type, source_id=source_id, created_by=ctx.user.id,
    )
    db.add(entry)
    db.flush()
    for l in legs:
        db.add(JournalLine(tenant_id=ctx.tenant_id, entry_id=entry.id, account_id=l.account_id, party_id=l.party_id, debit=l.debit, credit=l.credit))
    db.flush()
    return entry


def party_balance(db: Session, company_id: uuid.UUID, party_id: uuid.UUID, account_key: str) -> Decimal:
    """Receivable (AR) or payable (AP) balance for one party, straight from posted journal lines."""
    acc = account_by_key(db, company_id, account_key)
    dr, cr = db.execute(
        select(func.coalesce(func.sum(JournalLine.debit), 0), func.coalesce(func.sum(JournalLine.credit), 0)).where(
            JournalLine.account_id == acc.id, JournalLine.party_id == party_id
        )
    ).one()
    return money(Decimal(dr) - Decimal(cr)) if account_key == "AR" else money(Decimal(cr) - Decimal(dr))


def trial_balance(db: Session, company_id: uuid.UUID) -> list[dict]:
    rows = db.execute(
        select(Account.code, Account.name, Account.kind, func.coalesce(func.sum(JournalLine.debit), 0), func.coalesce(func.sum(JournalLine.credit), 0))
        .join(JournalLine, JournalLine.account_id == Account.id, isouter=True)
        .where(Account.company_id == company_id)
        .group_by(Account.code, Account.name, Account.kind)
        .order_by(Account.code)
    ).all()
    out = []
    for code, name, kind, dr, cr in rows:
        net = Decimal(dr) - Decimal(cr)
        if net:
            out.append({"code": code, "name": name, "kind": kind, "debit": money(net) if net > 0 else Decimal("0.00"), "credit": money(-net) if net < 0 else Decimal("0.00")})
    return out


def reverse_journal(ctx: Ctx, entry: JournalEntry, on: date, reason: str) -> JournalEntry:
    if entry.status != "posted":
        raise Invalid("ALREADY_REVERSED", "This journal has already been reversed")
    lines = ctx.db.scalars(select(JournalLine).where(JournalLine.entry_id == entry.id)).all()
    legs = [Leg(l.account_id, debit=l.credit, credit=l.debit, party_id=l.party_id) for l in lines]
    rev = post_journal(ctx, company_id=entry.company_id, on=on, narration=f"Reversal of {entry.number}: {reason}", source_type="reversal", source_id=entry.id, legs=legs)
    rev.reversal_of_id = entry.id
    entry.status = "reversed"
    ctx.db.flush()
    return rev
