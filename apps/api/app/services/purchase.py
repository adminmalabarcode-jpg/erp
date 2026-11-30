"""Goods receipt (GRN): stock in at cost, weighted-average update, Dr Inventory / Cr Goods received not invoiced (plan §11.2)."""

import uuid
from dataclasses import dataclass
from datetime import UTC, date, datetime
from decimal import Decimal

from sqlalchemy import select

from app.core.deps import Ctx
from app.core.errors import Conflict, Invalid, NotFound
from app.domain.calc import COST, money, qty
from app.models import GoodsReceipt, GoodsReceiptLine, Item, ItemUnit, ItemVariant, Party, Warehouse
from app.services import stock
from app.services.common import audit, ensure_open_period, next_number
from app.services.ledger import Leg, account_by_key, post_journal


@dataclass
class GrnLineIn:
    variant_id: uuid.UUID
    quantity: Decimal
    unit_cost: Decimal
    unit_id: uuid.UUID | None = None
    rejected_qty: Decimal = Decimal("0")


def create_grn(ctx: Ctx, *, warehouse_id: uuid.UUID, supplier_id: uuid.UUID, receipt_date: date, supplier_ref: str | None, lines: list[GrnLineIn]) -> GoodsReceipt:
    db = ctx.db
    if not lines:
        raise Invalid("NO_LINES", "Add at least one item", {"lines": "Required"})
    if db.get(Warehouse, warehouse_id) is None:
        raise Invalid("BAD_WAREHOUSE", "Unknown warehouse", {"warehouse_id": "Unknown"})
    supplier = db.get(Party, supplier_id)
    if supplier is None or supplier.kind not in ("supplier", "both"):
        raise Invalid("BAD_SUPPLIER", "Supplier not found", {"supplier_id": "Unknown supplier"})
    grn = GoodsReceipt(tenant_id=ctx.tenant_id, company_id=ctx.company_id, warehouse_id=warehouse_id, supplier_id=supplier_id, receipt_date=receipt_date, supplier_ref=supplier_ref, created_by=ctx.user.id)
    db.add(grn)
    db.flush()
    total = Decimal("0")
    for n, li in enumerate(lines, start=1):
        if li.quantity < 0 or li.rejected_qty < 0 or li.unit_cost < 0 or (li.quantity == 0 and li.rejected_qty == 0):
            raise Invalid("BAD_LINE", f"Line {n}: quantities and cost must be positive", {f"lines.{n}": "Invalid"})
        variant = db.get(ItemVariant, li.variant_id)
        if variant is None:
            raise Invalid("UNKNOWN_ITEM", f"Line {n}: item not found", {f"lines.{n}.variant_id": "Unknown"})
        item = db.get(Item, variant.item_id)
        unit_id, factor = item.base_unit_id, Decimal("1")
        if li.unit_id and li.unit_id != item.base_unit_id:
            iu = db.scalars(select(ItemUnit).where(ItemUnit.item_id == item.id, ItemUnit.unit_id == li.unit_id)).one_or_none()
            if iu is None:
                raise Invalid("UNIT_NOT_ALLOWED", f"Line {n}: {item.name} is not bought in that unit")
            unit_id, factor = li.unit_id, iu.factor
        line_cost = money(li.quantity * li.unit_cost)
        db.add(GoodsReceiptLine(tenant_id=ctx.tenant_id, grn_id=grn.id, line_no=n, variant_id=variant.id, unit_id=unit_id, factor=factor, quantity=qty(li.quantity), rejected_qty=qty(li.rejected_qty), unit_cost=li.unit_cost.quantize(COST), line_cost=line_cost))
        total += line_cost
    grn.total_cost = money(total)
    db.flush()
    audit(ctx, "create", "goods_receipt", grn.id, f"Draft GRN {grn.total_cost}")
    return grn


def post_grn(ctx: Ctx, grn: GoodsReceipt) -> GoodsReceipt:
    db = ctx.db
    if grn.status == "posted":
        raise Conflict("ALREADY_POSTED", f"GRN {grn.number} is already posted")
    ensure_open_period(db, grn.company_id, grn.receipt_date)
    grn.number = next_number(db, ctx.tenant_id, grn.company_id, "goods_receipt")
    lines = db.scalars(select(GoodsReceiptLine).where(GoodsReceiptLine.grn_id == grn.id).order_by(GoodsReceiptLine.variant_id)).all()
    for line in lines:
        if line.quantity > 0:
            stock.receive(
                db, ctx.tenant_id, warehouse_id=grn.warehouse_id, variant_id=line.variant_id, base_qty=line.quantity * line.factor,
                unit_cost=line.unit_cost / line.factor, source_type="goods_receipt", source_id=grn.id, source_no=grn.number,
            )
    if grn.total_cost > 0:
        entry = post_journal(
            ctx, company_id=grn.company_id, on=grn.receipt_date, narration=f"Goods receipt {grn.number}", source_type="goods_receipt", source_id=grn.id,
            legs=[Leg(account_by_key(db, grn.company_id, "INVENTORY").id, debit=grn.total_cost), Leg(account_by_key(db, grn.company_id, "GRNI").id, credit=grn.total_cost, party_id=grn.supplier_id)],
        )
        grn.journal_entry_id = entry.id
    grn.status = "posted"
    grn.posted_at = datetime.now(UTC)
    db.flush()
    audit(ctx, "post", "goods_receipt", grn.id, f"Posted {grn.number} for {grn.total_cost}")
    return grn


def get_grn(ctx: Ctx, grn_id: uuid.UUID) -> GoodsReceipt:
    grn = ctx.db.get(GoodsReceipt, grn_id)
    if grn is None:
        raise NotFound("Goods receipt")
    return grn
