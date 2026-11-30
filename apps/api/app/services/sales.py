"""Sales invoices: create draft → approval (credit / discount) → post (stock out + journal) – plan §11.1, §10.3."""

import uuid
from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta
from decimal import Decimal

from sqlalchemy import select

from app.core.deps import Ctx
from app.core.errors import Conflict, Forbidden, Invalid, NotFound
from app.domain.calc import credit_exposure_exceeded, line_amounts, money, qty
from app.models import Company, Item, ItemUnit, ItemVariant, Party, SalesInvoice, SalesInvoiceLine, Warehouse
from app.services import stock
from app.services.common import audit, ensure_open_period, next_number
from app.services.ledger import Leg, account_by_key, party_balance, post_journal

PAYMENT_ACCOUNT = {"cash": "CASH", "upi": "BANK", "card": "BANK"}


@dataclass
class LineIn:
    variant_id: uuid.UUID
    quantity: Decimal
    rate: Decimal | None = None  # default: item MRP (inclusive) or wholesale price
    unit_id: uuid.UUID | None = None  # default: item base unit
    discount_pct: Decimal = Decimal("0")


def _unit_factor(ctx: Ctx, item: Item, unit_id: uuid.UUID | None) -> tuple[uuid.UUID, Decimal]:
    if unit_id is None or unit_id == item.base_unit_id:
        return item.base_unit_id, Decimal("1")
    iu = ctx.db.scalars(select(ItemUnit).where(ItemUnit.item_id == item.id, ItemUnit.unit_id == unit_id)).one_or_none()
    if iu is None:
        raise Invalid("UNIT_NOT_ALLOWED", f"{item.name} is not sold in that unit")
    return unit_id, iu.factor


def create_invoice(
    ctx: Ctx, *, branch_id: uuid.UUID, warehouse_id: uuid.UUID, customer_id: uuid.UUID | None, invoice_date: date, lines: list[LineIn],
    payment_mode: str = "credit", prices_include_tax: bool = False, client_ref: str | None = None,
) -> SalesInvoice:
    db = ctx.db
    if not lines:
        raise Invalid("NO_LINES", "Add at least one item", {"lines": "Required"})
    if payment_mode not in ("credit", "cash", "upi", "card"):
        raise Invalid("BAD_PAYMENT_MODE", "Unknown payment mode", {"payment_mode": "credit, cash, upi or card"})
    wh = db.get(Warehouse, warehouse_id)
    if wh is None or wh.branch_id != branch_id:
        raise Invalid("BAD_WAREHOUSE", "Warehouse does not belong to this branch", {"warehouse_id": "Not in branch"})
    company = db.get(Company, ctx.company_id)
    customer = None
    if customer_id:
        customer = db.get(Party, customer_id)
        if customer is None or customer.kind not in ("customer", "both"):
            raise Invalid("BAD_CUSTOMER", "Customer not found", {"customer_id": "Unknown customer"})
    if payment_mode == "credit" and customer is None:
        raise Invalid("CREDIT_NEEDS_CUSTOMER", "Credit sales need a customer", {"customer_id": "Required for credit"})
    inter_state = bool(customer and customer.state_code and company and customer.state_code != company.state_code)

    inv = SalesInvoice(
        tenant_id=ctx.tenant_id, company_id=ctx.company_id, branch_id=branch_id, warehouse_id=warehouse_id, customer_id=customer_id,
        invoice_date=invoice_date, due_date=invoice_date + timedelta(days=customer.payment_terms_days if customer else 0),
        payment_mode=payment_mode, prices_include_tax=prices_include_tax, inter_state=inter_state, client_ref=client_ref,
        created_by=ctx.user.id, approval_reasons=[],
    )
    db.add(inv)
    db.flush()

    totals = {"taxable": Decimal("0"), "cgst": Decimal("0"), "sgst": Decimal("0"), "igst": Decimal("0")}
    max_disc = company.max_discount_pct if company else Decimal("10")
    reasons: list[str] = []
    for n, li in enumerate(lines, start=1):
        variant = db.get(ItemVariant, li.variant_id)
        if variant is None:
            raise Invalid("UNKNOWN_ITEM", f"Line {n}: item not found", {f"lines.{n}.variant_id": "Unknown"})
        item = db.get(Item, variant.item_id)
        unit_id, factor = _unit_factor(ctx, item, li.unit_id)
        rate = li.rate if li.rate is not None else (item.mrp if prices_include_tax else (item.wholesale_price or item.mrp)) * factor
        try:
            a = line_amounts(qty(li.quantity), money(rate), li.discount_pct, item.tax_rate, inclusive=prices_include_tax, inter_state=inter_state)
        except ValueError as e:
            raise Invalid("BAD_LINE", f"Line {n}: {e}", {f"lines.{n}": str(e)}) from e
        if li.discount_pct > max_disc:
            reasons.append(f"Discount {li.discount_pct}% on {variant.sku} is above the {max_disc}% limit")
        db.add(SalesInvoiceLine(
            tenant_id=ctx.tenant_id, invoice_id=inv.id, line_no=n, variant_id=variant.id, unit_id=unit_id, factor=factor,
            quantity=qty(li.quantity), rate=money(rate), discount_pct=li.discount_pct, tax_rate=item.tax_rate,
            taxable=a.taxable, cgst=a.cgst, sgst=a.sgst, igst=a.igst, total=a.total,
        ))
        totals["taxable"] += a.taxable
        totals["cgst"] += a.cgst
        totals["sgst"] += a.sgst
        totals["igst"] += a.igst
    inv.taxable_total = totals["taxable"]
    inv.cgst_total, inv.sgst_total, inv.igst_total = totals["cgst"], totals["sgst"], totals["igst"]
    inv.grand_total = totals["taxable"] + totals["cgst"] + totals["sgst"] + totals["igst"]
    inv.approval_reasons = reasons
    db.flush()
    audit(ctx, "create", "sales_invoice", inv.id, f"Draft invoice {inv.grand_total} created")
    return inv


def approval_reasons(ctx: Ctx, inv: SalesInvoice) -> list[str]:
    reasons = [r for r in inv.approval_reasons if r.startswith("Discount")]
    if inv.payment_mode == "credit" and inv.customer_id:
        customer = ctx.db.get(Party, inv.customer_id)
        outstanding = party_balance(ctx.db, inv.company_id, inv.customer_id, "AR")
        over = credit_exposure_exceeded(outstanding, inv.grand_total, customer.credit_limit if customer else None)
        if over > 0:
            reasons.append(f"Credit limit exceeded by {over}")
    return reasons


def post_invoice(ctx: Ctx, inv: SalesInvoice) -> SalesInvoice:
    """Post: stock out at average cost + balanced journal, in one transaction. Needs approval first when limits are crossed."""
    db = ctx.db
    if inv.status == "posted":
        raise Conflict("ALREADY_POSTED", f"Invoice {inv.number} is already posted")
    if inv.status == "cancelled":
        raise Conflict("CANCELLED", "Cancelled invoices cannot be posted")
    ensure_open_period(db, inv.company_id, inv.invoice_date)

    reasons = approval_reasons(ctx, inv)
    if reasons and inv.status != "approved":
        inv.status = "pending_approval"
        inv.approval_reasons = reasons
        db.flush()
        audit(ctx, "approval_requested", "sales_invoice", inv.id, "; ".join(reasons))
        return inv

    inv.number = next_number(db, ctx.tenant_id, inv.company_id, "sales_invoice")
    wh = db.get(Warehouse, inv.warehouse_id)
    lines = db.scalars(select(SalesInvoiceLine).where(SalesInvoiceLine.invoice_id == inv.id).order_by(SalesInvoiceLine.variant_id)).all()
    cost_total = Decimal("0")
    for line in lines:  # sorted by variant → consistent lock order, no deadlocks between parallel postings
        variant = db.get(ItemVariant, line.variant_id)
        unit_cost = stock.issue(
            db, ctx.tenant_id, warehouse_id=inv.warehouse_id, variant_id=line.variant_id, base_qty=line.quantity * line.factor,
            allow_negative=wh.allow_negative, label=variant.sku, source_type="sales_invoice", source_id=inv.id, source_no=inv.number,
        )
        line.unit_cost = unit_cost
        cost_total += line.quantity * line.factor * unit_cost
    inv.cost_total = money(cost_total)

    tax = inv.cgst_total + inv.sgst_total + inv.igst_total
    debit_key = "AR" if inv.payment_mode == "credit" else PAYMENT_ACCOUNT[inv.payment_mode]
    legs = [
        Leg(account_by_key(db, inv.company_id, debit_key).id, debit=inv.grand_total, party_id=inv.customer_id if debit_key == "AR" else None),
        Leg(account_by_key(db, inv.company_id, "SALES").id, credit=inv.taxable_total),
        Leg(account_by_key(db, inv.company_id, "OUTPUT_GST").id, credit=tax),
        Leg(account_by_key(db, inv.company_id, "COGS").id, debit=inv.cost_total),
        Leg(account_by_key(db, inv.company_id, "INVENTORY").id, credit=inv.cost_total),
    ]
    entry = post_journal(ctx, company_id=inv.company_id, on=inv.invoice_date, narration=f"Sales invoice {inv.number}", source_type="sales_invoice", source_id=inv.id, legs=legs)
    inv.journal_entry_id = entry.id
    inv.status = "posted"
    inv.posted_at = datetime.now(UTC)
    db.flush()
    audit(ctx, "post", "sales_invoice", inv.id, f"Posted {inv.number} for {inv.grand_total}")
    return inv


def approve_invoice(ctx: Ctx, inv: SalesInvoice) -> SalesInvoice:
    """Separation of duties (plan §4.2): the person who raised the invoice cannot approve it."""
    if inv.status != "pending_approval":
        raise Conflict("NOT_PENDING", "Only invoices waiting for approval can be approved")
    ctx.require("sales.approve")
    if any(r.startswith("Credit") for r in inv.approval_reasons):
        ctx.require("sales.credit_override")
    if any(r.startswith("Discount") for r in inv.approval_reasons):
        ctx.require("sales.discount_override")
    if inv.created_by == ctx.user.id:
        raise Forbidden("You cannot approve an invoice you created")
    inv.status = "approved"
    inv.approved_by = ctx.user.id
    ctx.db.flush()
    audit(ctx, "approve", "sales_invoice", inv.id, "; ".join(inv.approval_reasons))
    return inv


def get_invoice(ctx: Ctx, invoice_id: uuid.UUID) -> SalesInvoice:
    inv = ctx.db.get(SalesInvoice, invoice_id)
    if inv is None:
        raise NotFound("Invoice")
    return inv


def find_by_client_ref(ctx: Ctx, client_ref: str) -> SalesInvoice | None:
    return ctx.db.scalars(select(SalesInvoice).where(SalesInvoice.client_ref == client_ref)).one_or_none()


def receive_payment(ctx: Ctx, *, customer_id: uuid.UUID, amount: Decimal, mode: str, on: date, reference: str | None) -> str:
    """Customer receipt: Dr Cash/Bank, Cr Receivable for that customer."""
    if amount <= 0:
        raise Invalid("BAD_AMOUNT", "Amount must be positive", {"amount": "Must be more than 0"})
    customer = ctx.db.get(Party, customer_id)
    if customer is None:
        raise NotFound("Customer")
    key = "CASH" if mode == "cash" else "BANK"
    entry = post_journal(
        ctx, company_id=ctx.company_id, on=on, narration=f"Receipt from {customer.name}" + (f" · {reference}" if reference else ""),
        source_type="receipt", source_id=None,
        legs=[Leg(account_by_key(ctx.db, ctx.company_id, key).id, debit=money(amount)), Leg(account_by_key(ctx.db, ctx.company_id, "AR").id, credit=money(amount), party_id=customer_id)],
    )
    audit(ctx, "receipt", "party", customer_id, f"Received {money(amount)} ({entry.number})")
    return entry.number
