import uuid
from decimal import Decimal

from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field
from sqlalchemy import func, select

from app.api.common import page, plain, row
from app.core.deps import Ctx, need
from app.core.errors import NotFound
from app.models import Branch, Company, ItemUnit, ItemVariant, JournalEntry, JournalLine, Party, Unit, Warehouse
from app.services import items as svc
from app.services.common import audit
from app.services.ledger import account_by_key, party_balance

router = APIRouter(tags=["master data"])


# ---- organisation ---------------------------------------------------------

@router.get("/org/companies")
def companies(ctx: Ctx = Depends(need("items.view"))) -> list[dict]:
    return [row(c, "id", "legal_name", "gstin", "state_code") for c in ctx.db.scalars(select(Company).order_by(Company.legal_name))]


@router.get("/org/branches")
def branches(ctx: Ctx = Depends(need("items.view"))) -> list[dict]:
    return [row(b, "id", "code", "name", "company_id") for b in ctx.db.scalars(select(Branch).where(Branch.company_id == ctx.company_id).order_by(Branch.code))]


@router.get("/org/warehouses")
def warehouses(ctx: Ctx = Depends(need("items.view"))) -> list[dict]:
    return [row(w, "id", "code", "name", "branch_id", "allow_negative") for w in ctx.db.scalars(select(Warehouse).order_by(Warehouse.code))]


# ---- units & items ----------------------------------------------------------

@router.get("/units")
def units(ctx: Ctx = Depends(need("items.view"))) -> list[dict]:
    return [row(u, "id", "code", "name", "decimals") for u in ctx.db.scalars(select(Unit).order_by(Unit.code))]


class VariantIn(BaseModel):
    size: str | None = Field(default=None, max_length=20)
    colour: str | None = Field(default=None, max_length=30)
    barcode: str | None = Field(default=None, max_length=32)


class PackIn(BaseModel):
    unit_code: str
    factor: Decimal = Field(gt=0)
    barcode: str | None = Field(default=None, max_length=32)


class ItemCreate(BaseModel):
    code: str = Field(min_length=1, max_length=30)
    name: str = Field(min_length=2, max_length=160)
    base_unit: str = "PCS"
    category: str | None = None
    brand: str | None = None
    hsn: str | None = Field(default=None, pattern=r"^(\d{4}|\d{6}|\d{8})$")
    tax_rate: Decimal = Field(default=Decimal("5"), ge=0, le=28)
    mrp: Decimal = Field(default=Decimal("0"), ge=0)
    wholesale_price: Decimal | None = Field(default=None, ge=0)
    sizes: list[str] = []
    colours: list[str] = []
    variants: list[VariantIn] = []
    packs: list[PackIn] = []
    generate_barcodes: bool = True


def _item_out(item, variants) -> dict:
    return row(item, "id", "code", "name", "category", "brand", "hsn", "tax_rate", "mrp", "wholesale_price", "status",
               variants=[row(v, "id", "sku", "size", "colour", "barcode") for v in variants])


@router.get("/items")
def list_items(q: str | None = None, limit: int = Query(50, le=200), offset: int = 0, ctx: Ctx = Depends(need("items.view"))) -> dict:
    total, found = svc.search_items(ctx, q, limit, offset)
    return page(total, [_item_out(i, vs) for i, vs in found], limit, offset)


@router.post("/items", status_code=201)
def create_item(body: ItemCreate, ctx: Ctx = Depends(need("items.edit"))) -> dict:
    variants = [svc.VariantIn(**v.model_dump()) for v in body.variants]
    if not variants and (body.sizes or body.colours):  # size × colour matrix
        variants = [svc.VariantIn(size=s, colour=c) for s in (body.sizes or [None]) for c in (body.colours or [None])]
    item = svc.create_item(ctx, svc.ItemIn(
        code=body.code, name=body.name, base_unit=body.base_unit, category=body.category, brand=body.brand, hsn=body.hsn,
        tax_rate=body.tax_rate, mrp=body.mrp, wholesale_price=body.wholesale_price, variants=variants,
        packs=[svc.PackIn(**p.model_dump()) for p in body.packs], generate_barcodes=body.generate_barcodes,
    ))
    variants_out = ctx.db.scalars(select(ItemVariant).where(ItemVariant.item_id == item.id).order_by(ItemVariant.sku)).all()
    return _item_out(item, variants_out)


@router.get("/items/barcode/{code}")
def scan(code: str, ctx: Ctx = Depends(need("items.view"))) -> dict:
    hit = svc.lookup_barcode(ctx, code)
    if hit is None:
        raise NotFound("Barcode")
    return {k: (str(v) if not isinstance(v, str) else v) for k, v in hit.items()}


@router.get("/items/{item_id}/packs")
def packs(item_id: uuid.UUID, ctx: Ctx = Depends(need("items.view"))) -> list[dict]:
    return [row(p, "unit_id", "factor", "barcode") for p in ctx.db.scalars(select(ItemUnit).where(ItemUnit.item_id == item_id))]


class ImportRowIn(BaseModel):
    row: int
    code: str
    name: str
    barcode: str | None = None
    hsn: str | None = None
    size: str | None = None
    colour: str | None = None
    unit: str = "Pcs"
    mrp: str | None = None
    tax_rate: str | None = None


class ImportIn(BaseModel):
    rows: list[ImportRowIn] = Field(max_length=50000)


@router.post("/items/import/check")
def import_check(body: ImportIn, ctx: Ctx = Depends(need("items.import"))) -> dict:
    return svc.check_import(ctx, [svc.ImportRow(**r.model_dump()) for r in body.rows])


@router.post("/items/import")
def import_commit(body: ImportIn, ctx: Ctx = Depends(need("items.import"))) -> dict:
    return svc.commit_import(ctx, [svc.ImportRow(**r.model_dump()) for r in body.rows])


# ---- parties ------------------------------------------------------------------

class PartyCreate(BaseModel):
    code: str = Field(min_length=1, max_length=20)
    name: str = Field(min_length=2, max_length=160)
    kind: str = Field(pattern="^(customer|supplier|both)$")
    gstin: str | None = Field(default=None, pattern=r"^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$")
    phone: str | None = None
    credit_limit: Decimal | None = Field(default=None, ge=0)
    payment_terms_days: int = Field(default=0, ge=0, le=365)


@router.get("/parties")
def list_parties(kind: str | None = None, q: str | None = None, ctx: Ctx = Depends(need("parties.view"))) -> list[dict]:
    stmt = select(Party).order_by(Party.name)
    if kind in ("customer", "supplier"):
        stmt = stmt.where(Party.kind.in_([kind, "both"]))
    if q:
        stmt = stmt.where(func.lower(Party.name).like(f"%{q.lower()}%"))
    out = []
    for p in ctx.db.scalars(stmt.limit(200)):
        bal = party_balance(ctx.db, ctx.company_id, p.id, "AR" if p.kind != "supplier" else "GRNI")
        out.append(row(p, "id", "code", "name", "kind", "gstin", "phone", "credit_limit", "payment_terms_days", balance=bal))
    return out


@router.get("/parties/{party_id}/ledger")
def party_ledger(party_id: uuid.UUID, ctx: Ctx = Depends(need("parties.view"))) -> dict:
    """Statement for one party: receivable lines for a customer, payable lines (received-not-invoiced + payables) for a supplier."""
    p = ctx.db.get(Party, party_id)
    if p is None:
        raise NotFound("Party")
    supplier = p.kind == "supplier"
    keys = ["GRNI", "AP"] if supplier else ["AR"]
    accounts = [account_by_key(ctx.db, ctx.company_id, k).id for k in keys]
    lines = ctx.db.execute(
        select(JournalLine, JournalEntry).join(JournalEntry, JournalEntry.id == JournalLine.entry_id)
        .where(JournalLine.party_id == p.id, JournalLine.account_id.in_(accounts))
        .order_by(JournalEntry.entry_date, JournalEntry.number)
    ).all()
    running = Decimal("0")
    out = []
    for l, e in lines:
        running += (l.credit - l.debit) if supplier else (l.debit - l.credit)
        out.append(plain({"date": e.entry_date, "number": e.number, "narration": e.narration, "source_type": e.source_type, "debit": l.debit, "credit": l.credit, "balance": running}))
    return plain({"party": row(p, "id", "code", "name", "kind", "gstin", "phone", "credit_limit", "payment_terms_days"), "balance": running, "lines": out})


@router.post("/parties", status_code=201)
def create_party(body: PartyCreate, ctx: Ctx = Depends(need("parties.edit"))) -> dict:
    p = Party(tenant_id=ctx.tenant_id, **body.model_dump(), state_code=body.gstin[:2] if body.gstin else None)
    ctx.db.add(p)
    ctx.db.flush()
    audit(ctx, "create", "party", p.id, f"{body.kind} {body.name}")
    return row(p, "id", "code", "name", "kind", "gstin", "credit_limit")
