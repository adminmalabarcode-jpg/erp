"""Sales, purchase, inventory, finance and dashboard endpoints."""

import uuid
from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field
from sqlalchemy import func, select

from app.api.common import page, plain, row
from app.core.deps import Ctx, need
from app.core.errors import Invalid, NotFound
from app.domain.calc import money
from app.models import (
    Account, GoodsReceipt, GoodsReceiptLine, Item, ItemVariant, JournalEntry, JournalLine, Party, SalesInvoice,
    SalesInvoiceLine, StockBalance, Warehouse,
)
from app.services import purchase as psvc
from app.services import sales as ssvc
from app.services.ledger import Leg, account_by_key, post_journal, reverse_journal, trial_balance

router = APIRouter()

INV_FIELDS = ("id", "number", "status", "invoice_date", "due_date", "customer_id", "payment_mode", "taxable_total", "cgst_total", "sgst_total", "igst_total", "grand_total", "cost_total", "approval_reasons", "client_ref")


# ---- sales -----------------------------------------------------------------

class LineIn(BaseModel):
    variant_id: uuid.UUID
    quantity: Decimal = Field(gt=0)
    rate: Decimal | None = Field(default=None, ge=0)
    unit_id: uuid.UUID | None = None
    discount_pct: Decimal = Field(default=Decimal("0"), ge=0, le=100)


class InvoiceIn(BaseModel):
    branch_id: uuid.UUID
    warehouse_id: uuid.UUID
    customer_id: uuid.UUID | None = None
    invoice_date: date
    payment_mode: str = "credit"
    prices_include_tax: bool = False
    lines: list[LineIn] = Field(min_length=1, max_length=500)


def _invoice_out(ctx: Ctx, inv: SalesInvoice) -> dict:
    lines = ctx.db.scalars(select(SalesInvoiceLine).where(SalesInvoiceLine.invoice_id == inv.id).order_by(SalesInvoiceLine.line_no)).all()
    return row(inv, *INV_FIELDS, lines=[row(l, "line_no", "variant_id", "quantity", "rate", "discount_pct", "tax_rate", "taxable", "cgst", "sgst", "igst", "total") for l in lines])


def _lines(body: InvoiceIn) -> list[ssvc.LineIn]:
    return [ssvc.LineIn(**l.model_dump()) for l in body.lines]


@router.post("/sales/invoices", status_code=201, tags=["sales"])
def create_invoice(body: InvoiceIn, ctx: Ctx = Depends(need("sales.create"))) -> dict:
    inv = ssvc.create_invoice(ctx, branch_id=body.branch_id, warehouse_id=body.warehouse_id, customer_id=body.customer_id, invoice_date=body.invoice_date, lines=_lines(body), payment_mode=body.payment_mode, prices_include_tax=body.prices_include_tax)
    return _invoice_out(ctx, inv)


@router.get("/sales/invoices", tags=["sales"])
def list_invoices(status: str | None = None, limit: int = Query(50, le=200), offset: int = 0, ctx: Ctx = Depends(need("sales.view"))) -> dict:
    stmt = select(SalesInvoice).where(SalesInvoice.company_id == ctx.company_id)
    if status:
        stmt = stmt.where(SalesInvoice.status == status)
    total = ctx.db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    rows = ctx.db.scalars(stmt.order_by(SalesInvoice.created_at.desc()).limit(limit).offset(offset)).all()
    names = {p.id: p.name for p in ctx.db.scalars(select(Party).where(Party.id.in_({r.customer_id for r in rows if r.customer_id})))}
    return page(total, [row(r, *INV_FIELDS, customer=names.get(r.customer_id, "Walk-in customer")) for r in rows], limit, offset)


@router.get("/sales/invoices/{invoice_id}", tags=["sales"])
def get_invoice(invoice_id: uuid.UUID, ctx: Ctx = Depends(need("sales.view"))) -> dict:
    return _invoice_out(ctx, ssvc.get_invoice(ctx, invoice_id))


@router.post("/sales/invoices/{invoice_id}/post", tags=["sales"])
def post_invoice(invoice_id: uuid.UUID, ctx: Ctx = Depends(need("sales.post"))) -> dict:
    return _invoice_out(ctx, ssvc.post_invoice(ctx, ssvc.get_invoice(ctx, invoice_id)))


@router.post("/sales/invoices/{invoice_id}/approve", tags=["sales"])
def approve_invoice(invoice_id: uuid.UUID, ctx: Ctx = Depends(need("sales.approve"))) -> dict:
    inv = ssvc.approve_invoice(ctx, ssvc.get_invoice(ctx, invoice_id))
    return _invoice_out(ctx, inv)


class PosCheckoutIn(BaseModel):
    client_ref: str = Field(min_length=8, max_length=64, description="Unique per bill from the till; retries return the same invoice")
    branch_id: uuid.UUID
    warehouse_id: uuid.UUID
    customer_id: uuid.UUID | None = None
    payment_mode: str = Field(pattern="^(cash|upi|card)$")
    lines: list[LineIn] = Field(min_length=1, max_length=200)


@router.post("/sales/pos-checkout", tags=["sales"])
def pos_checkout(body: PosCheckoutIn, ctx: Ctx = Depends(need("sales.post"))) -> dict:
    """Counter sale in one call: prices include GST, invoice is created and posted. Safe to retry (idempotent on client_ref)."""
    existing = ssvc.find_by_client_ref(ctx, body.client_ref)
    if existing:
        return {**_invoice_out(ctx, existing), "replayed": True}
    inv = ssvc.create_invoice(ctx, branch_id=body.branch_id, warehouse_id=body.warehouse_id, customer_id=body.customer_id, invoice_date=date.today(),
                              lines=[ssvc.LineIn(**l.model_dump()) for l in body.lines], payment_mode=body.payment_mode, prices_include_tax=True, client_ref=body.client_ref)
    inv = ssvc.post_invoice(ctx, inv)
    return {**_invoice_out(ctx, inv), "replayed": False}


class ReceiptIn(BaseModel):
    customer_id: uuid.UUID
    amount: Decimal = Field(gt=0)
    mode: str = Field(pattern="^(cash|bank)$")
    on: date
    reference: str | None = Field(default=None, max_length=60)


@router.post("/sales/receipts", status_code=201, tags=["sales"])
def receipt(body: ReceiptIn, ctx: Ctx = Depends(need("sales.post"))) -> dict:
    number = ssvc.receive_payment(ctx, customer_id=body.customer_id, amount=body.amount, mode=body.mode, on=body.on, reference=body.reference)
    return {"journal_number": number}


@router.get("/sales/receipts", tags=["sales"])
def list_receipts(limit: int = Query(50, le=200), ctx: Ctx = Depends(need("sales.view"))) -> list[dict]:
    entries = ctx.db.scalars(select(JournalEntry).where(JournalEntry.company_id == ctx.company_id, JournalEntry.source_type == "receipt")
                             .order_by(JournalEntry.entry_date.desc(), JournalEntry.number.desc()).limit(limit)).all()
    if not entries:
        return []
    lines = ctx.db.execute(select(JournalLine, Account).join(Account, Account.id == JournalLine.account_id).where(JournalLine.entry_id.in_([e.id for e in entries]))).all()
    names = {p.id: p.name for p in ctx.db.scalars(select(Party).where(Party.id.in_({l.party_id for l, _ in lines if l.party_id})))}
    out = []
    for e in entries:
        mine = [(l, a) for l, a in lines if l.entry_id == e.id]
        paid_in = next(((l, a) for l, a in mine if l.debit > 0), None)
        party = next((l.party_id for l, _ in mine if l.party_id), None)
        out.append(plain({"id": e.id, "number": e.number, "date": e.entry_date, "status": e.status, "customer_id": party, "customer": names.get(party),
                          "mode": "Cash" if paid_in and paid_in[1].system_key == "CASH" else "Bank", "amount": paid_in[0].debit if paid_in else Decimal("0")}))
    return out


# ---- purchase ----------------------------------------------------------------

class GrnLineIn(BaseModel):
    variant_id: uuid.UUID
    quantity: Decimal = Field(ge=0)
    rejected_qty: Decimal = Field(default=Decimal("0"), ge=0)
    unit_cost: Decimal = Field(ge=0)
    unit_id: uuid.UUID | None = None


class GrnIn(BaseModel):
    warehouse_id: uuid.UUID
    supplier_id: uuid.UUID
    receipt_date: date
    supplier_ref: str | None = Field(default=None, max_length=40)
    lines: list[GrnLineIn] = Field(min_length=1, max_length=500)


def _grn_out(ctx: Ctx, g: GoodsReceipt) -> dict:
    lines = ctx.db.scalars(select(GoodsReceiptLine).where(GoodsReceiptLine.grn_id == g.id).order_by(GoodsReceiptLine.line_no)).all()
    return row(g, "id", "number", "status", "receipt_date", "supplier_id", "supplier_ref", "total_cost",
               lines=[row(l, "line_no", "variant_id", "quantity", "rejected_qty", "unit_cost", "line_cost") for l in lines])


@router.post("/purchase/grns", status_code=201, tags=["purchase"])
def create_grn(body: GrnIn, ctx: Ctx = Depends(need("purchase.create"))) -> dict:
    g = psvc.create_grn(ctx, warehouse_id=body.warehouse_id, supplier_id=body.supplier_id, receipt_date=body.receipt_date, supplier_ref=body.supplier_ref, lines=[psvc.GrnLineIn(**l.model_dump()) for l in body.lines])
    return _grn_out(ctx, g)


@router.get("/purchase/grns", tags=["purchase"])
def list_grns(ctx: Ctx = Depends(need("purchase.view"))) -> list[dict]:
    grns = ctx.db.scalars(select(GoodsReceipt).where(GoodsReceipt.company_id == ctx.company_id).order_by(GoodsReceipt.created_at.desc()).limit(200)).all()
    ids = [g.id for g in grns]
    qty = {gid: (rec, rej) for gid, rec, rej in ctx.db.execute(
        select(GoodsReceiptLine.grn_id, func.sum(GoodsReceiptLine.quantity * GoodsReceiptLine.factor), func.sum(GoodsReceiptLine.rejected_qty * GoodsReceiptLine.factor))
        .where(GoodsReceiptLine.grn_id.in_(ids)).group_by(GoodsReceiptLine.grn_id))} if ids else {}
    names = {p.id: p.name for p in ctx.db.scalars(select(Party).where(Party.id.in_({g.supplier_id for g in grns})))} if grns else {}
    return [row(g, "id", "number", "status", "receipt_date", "supplier_id", "supplier_ref", "total_cost", supplier=names.get(g.supplier_id),
                received_qty=qty.get(g.id, (0, 0))[0], rejected_qty=qty.get(g.id, (0, 0))[1]) for g in grns]


@router.post("/purchase/grns/{grn_id}/post", tags=["purchase"])
def post_grn(grn_id: uuid.UUID, ctx: Ctx = Depends(need("purchase.post"))) -> dict:
    return _grn_out(ctx, psvc.post_grn(ctx, psvc.get_grn(ctx, grn_id)))


# ---- inventory -----------------------------------------------------------------

@router.get("/inventory/balances", tags=["inventory"])
def balances(warehouse_id: uuid.UUID | None = None, ctx: Ctx = Depends(need("inventory.view"))) -> list[dict]:
    stmt = (
        select(StockBalance, ItemVariant, Item, Warehouse)
        .join(ItemVariant, ItemVariant.id == StockBalance.variant_id)
        .join(Item, Item.id == ItemVariant.item_id)
        .join(Warehouse, Warehouse.id == StockBalance.warehouse_id)
        .order_by(Item.name, ItemVariant.sku)
    )
    if warehouse_id:
        stmt = stmt.where(StockBalance.warehouse_id == warehouse_id)
    return [
        plain({"item": i.name, "sku": v.sku, "size": v.size, "colour": v.colour, "barcode": v.barcode, "warehouse": w.name, "on_hand": b.on_hand, "reserved": b.reserved,
               "available": b.on_hand - b.reserved, "avg_cost": b.avg_cost, "value": money(b.on_hand * b.avg_cost)})
        for b, v, i, w in ctx.db.execute(stmt).all()
    ]


# ---- finance -----------------------------------------------------------------------

@router.get("/finance/accounts", tags=["finance"])
def accounts(ctx: Ctx = Depends(need("finance.view"))) -> list[dict]:
    return [row(a, "id", "code", "name", "kind", "group_name", "system_key", "is_control", "allow_manual") for a in ctx.db.scalars(select(Account).where(Account.company_id == ctx.company_id).order_by(Account.code))]


@router.get("/finance/trial-balance", tags=["finance"])
def get_trial_balance(ctx: Ctx = Depends(need("finance.view"))) -> dict:
    rows = trial_balance(ctx.db, ctx.company_id)
    dr = sum((r["debit"] for r in rows), Decimal("0"))
    cr = sum((r["credit"] for r in rows), Decimal("0"))
    return plain({"rows": rows, "total_debit": dr, "total_credit": cr, "balanced": dr == cr})


class JournalLineIn(BaseModel):
    account_id: uuid.UUID
    debit: Decimal = Field(default=Decimal("0"), ge=0)
    credit: Decimal = Field(default=Decimal("0"), ge=0)


class JournalIn(BaseModel):
    entry_date: date
    narration: str = Field(min_length=3, max_length=300)
    lines: list[JournalLineIn] = Field(min_length=2, max_length=100)


@router.post("/finance/journals", status_code=201, tags=["finance"])
def manual_journal(body: JournalIn, ctx: Ctx = Depends(need("finance.journal"))) -> dict:
    ctx.require("finance.post")
    accs = {a.id: a for a in ctx.db.scalars(select(Account).where(Account.id.in_({l.account_id for l in body.lines})))}
    for l in body.lines:
        a = accs.get(l.account_id)
        if a is None:
            raise Invalid("UNKNOWN_ACCOUNT", "Account not found")
        if a.is_control or not a.allow_manual:
            raise Invalid("CONTROL_ACCOUNT", f"{a.code} {a.name} only takes postings from sales, purchase and payments")
    entry = post_journal(ctx, company_id=ctx.company_id, on=body.entry_date, narration=body.narration, source_type="manual", source_id=None,
                         legs=[Leg(l.account_id, debit=l.debit, credit=l.credit) for l in body.lines])
    return row(entry, "id", "number", "entry_date", "status")


@router.get("/finance/journals", tags=["finance"])
def list_journals(source_type: str | None = None, limit: int = Query(50, le=200), offset: int = 0, ctx: Ctx = Depends(need("finance.view"))) -> dict:
    stmt = select(JournalEntry).where(JournalEntry.company_id == ctx.company_id)
    if source_type:
        stmt = stmt.where(JournalEntry.source_type == source_type)
    total = ctx.db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    entries = ctx.db.scalars(stmt.order_by(JournalEntry.entry_date.desc(), JournalEntry.number.desc()).limit(limit).offset(offset)).all()
    ids = [e.id for e in entries]
    sums = {eid: (dr, cr) for eid, dr, cr in ctx.db.execute(
        select(JournalLine.entry_id, func.sum(JournalLine.debit), func.sum(JournalLine.credit)).where(JournalLine.entry_id.in_(ids)).group_by(JournalLine.entry_id))} if ids else {}
    return page(total, [row(e, "id", "number", "entry_date", "narration", "source_type", "status", "reversal_of_id",
                            debit=sums.get(e.id, (0, 0))[0], credit=sums.get(e.id, (0, 0))[1]) for e in entries], limit, offset)


@router.get("/finance/journals/{entry_id}", tags=["finance"])
def get_journal(entry_id: uuid.UUID, ctx: Ctx = Depends(need("finance.view"))) -> dict:
    entry = ctx.db.get(JournalEntry, entry_id)
    if entry is None or entry.company_id != ctx.company_id:
        raise NotFound("Journal")
    lines = ctx.db.execute(select(JournalLine, Account).join(Account, Account.id == JournalLine.account_id).where(JournalLine.entry_id == entry.id)).all()
    return row(entry, "id", "number", "entry_date", "narration", "source_type", "status", "reversal_of_id",
               lines=[plain({"account_code": a.code, "account": a.name, "party_id": l.party_id, "debit": l.debit, "credit": l.credit}) for l, a in lines])


class ReverseIn(BaseModel):
    on: date
    reason: str = Field(min_length=3, max_length=200)


@router.post("/finance/journals/{entry_id}/reverse", tags=["finance"])
def reverse(entry_id: uuid.UUID, body: ReverseIn, ctx: Ctx = Depends(need("finance.post"))) -> dict:
    entry = ctx.db.get(JournalEntry, entry_id)
    if entry is None:
        raise NotFound("Journal")
    rev = reverse_journal(ctx, entry, body.on, body.reason)
    return row(rev, "id", "number", "entry_date", "status", "reversal_of_id")


# ---- dashboard -------------------------------------------------------------------------

def _balance(ctx: Ctx, key: str) -> Decimal:
    acc = account_by_key(ctx.db, ctx.company_id, key)
    dr, cr = ctx.db.execute(select(func.coalesce(func.sum(JournalLine.debit), 0), func.coalesce(func.sum(JournalLine.credit), 0)).where(JournalLine.account_id == acc.id)).one()
    return money(Decimal(dr) - Decimal(cr))


@router.get("/dashboard/summary", tags=["dashboard"])
def summary(on: date | None = None, ctx: Ctx = Depends(need("reports.view"))) -> dict:
    day = on or date.today()
    sales_today = ctx.db.scalar(select(func.coalesce(func.sum(SalesInvoice.grand_total), 0)).where(SalesInvoice.company_id == ctx.company_id, SalesInvoice.status == "posted", SalesInvoice.invoice_date == day))
    return plain({
        "date": day,
        "sales_today": money(Decimal(sales_today)),
        "cash_and_bank": _balance(ctx, "CASH") + _balance(ctx, "BANK"),
        "receivables": _balance(ctx, "AR"),
        "payables": -(_balance(ctx, "AP") + _balance(ctx, "GRNI")),
        "stock_value": _balance(ctx, "INVENTORY"),
        "pending_approvals": ctx.db.scalar(select(func.count()).select_from(SalesInvoice).where(SalesInvoice.company_id == ctx.company_id, SalesInvoice.status == "pending_approval")),
    })
