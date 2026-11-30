"""Stock ledger (plan §11.4): movements are the source of truth; balances are locked while they change."""

import uuid
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import Conflict
from app.domain.calc import COST, weighted_average_cost
from app.models import StockBalance, StockMovement


def _locked_balance(db: Session, tenant_id: uuid.UUID, warehouse_id: uuid.UUID, variant_id: uuid.UUID) -> StockBalance:
    bal = db.scalars(
        select(StockBalance).where(StockBalance.warehouse_id == warehouse_id, StockBalance.variant_id == variant_id).with_for_update()
    ).one_or_none()
    if bal is None:
        bal = StockBalance(tenant_id=tenant_id, warehouse_id=warehouse_id, variant_id=variant_id, on_hand=Decimal("0"), reserved=Decimal("0"), avg_cost=Decimal("0"))
        db.add(bal)
        db.flush()
        bal = db.scalars(select(StockBalance).where(StockBalance.id == bal.id).with_for_update()).one()
    return bal


def receive(db: Session, tenant_id: uuid.UUID, *, warehouse_id: uuid.UUID, variant_id: uuid.UUID, base_qty: Decimal, unit_cost: Decimal, source_type: str, source_id: uuid.UUID, source_no: str) -> None:
    bal = _locked_balance(db, tenant_id, warehouse_id, variant_id)
    bal.avg_cost = weighted_average_cost(bal.on_hand, bal.avg_cost, base_qty, unit_cost)
    bal.on_hand = bal.on_hand + base_qty
    db.add(StockMovement(tenant_id=tenant_id, warehouse_id=warehouse_id, variant_id=variant_id, quantity=base_qty, unit_cost=unit_cost.quantize(COST), source_type=source_type, source_id=source_id, source_no=source_no))


def issue(db: Session, tenant_id: uuid.UUID, *, warehouse_id: uuid.UUID, variant_id: uuid.UUID, base_qty: Decimal, allow_negative: bool, label: str, source_type: str, source_id: uuid.UUID, source_no: str) -> Decimal:
    """Take stock out at average cost. Returns the cost per base unit. The row lock makes the availability check atomic."""
    bal = _locked_balance(db, tenant_id, warehouse_id, variant_id)
    available = bal.on_hand - bal.reserved
    if base_qty > available and not allow_negative:
        raise Conflict("INSUFFICIENT_STOCK", f"Only {available.normalize()} left of {label}", {"quantity": f"{available.normalize()} available"})
    bal.on_hand = bal.on_hand - base_qty
    db.add(StockMovement(tenant_id=tenant_id, warehouse_id=warehouse_id, variant_id=variant_id, quantity=-base_qty, unit_cost=bal.avg_cost, source_type=source_type, source_id=source_id, source_no=source_no))
    return bal.avg_cost
