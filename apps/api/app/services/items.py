"""Items with size × colour variants, packing units and barcodes; Excel/DB import with a dry-run check (plan §24.1)."""

import uuid
from dataclasses import dataclass, field
from decimal import Decimal, InvalidOperation

from sqlalchemy import func, or_, select

from app.core.deps import Ctx
from app.core.errors import Conflict, Invalid
from app.domain.calc import generate_ean13, is_valid_ean13, money
from app.models import Item, ItemUnit, ItemVariant, Unit
from app.services.common import audit

UNIT_ALIASES = {"nos": "PCS", "no": "PCS", "pc": "PCS", "pcs": "PCS", "piece": "PCS", "pieces": "PCS", "box": "BOX", "dozen": "DZN", "dzn": "DZN", "carton": "CTN", "ctn": "CTN", "mtr": "MTR", "metre": "MTR", "meter": "MTR"}
BARCODE_PREFIX = "890123456"  # company prefix for in-house EAN-13 codes (configurable later)


def check_barcode(code: str) -> str | None:
    """Return an error message, or None if the barcode is acceptable."""
    if not code.isdigit() and not code.isalnum():
        return "Barcode may only contain letters and digits"
    if len(code) == 13 and code.isdigit() and not is_valid_ean13(code):
        return "Not a valid EAN-13 (check digit is wrong)"
    return None


def barcode_in_use(ctx: Ctx, codes: list[str]) -> set[str]:
    if not codes:
        return set()
    a = ctx.db.scalars(select(ItemVariant.barcode).where(ItemVariant.barcode.in_(codes))).all()
    b = ctx.db.scalars(select(ItemUnit.barcode).where(ItemUnit.barcode.in_(codes))).all()
    return {c for c in [*a, *b] if c}


def next_barcode(ctx: Ctx) -> str:
    n = ctx.db.scalar(select(func.count()).select_from(ItemVariant)) or 0
    serial = 100 + n
    while True:
        code = generate_ean13(BARCODE_PREFIX, serial)
        if not barcode_in_use(ctx, [code]):
            return code
        serial += 1


@dataclass
class VariantIn:
    size: str | None = None
    colour: str | None = None
    barcode: str | None = None


@dataclass
class PackIn:
    unit_code: str
    factor: Decimal
    barcode: str | None = None


@dataclass
class ItemIn:
    code: str
    name: str
    base_unit: str = "PCS"
    category: str | None = None
    brand: str | None = None
    hsn: str | None = None
    tax_rate: Decimal = Decimal("5")
    mrp: Decimal = Decimal("0")
    wholesale_price: Decimal | None = None
    variants: list[VariantIn] = field(default_factory=list)
    packs: list[PackIn] = field(default_factory=list)
    generate_barcodes: bool = True


def unit_by_code(ctx: Ctx, code: str) -> Unit:
    canonical = UNIT_ALIASES.get(code.strip().lower(), code.strip().upper())
    u = ctx.db.scalars(select(Unit).where(Unit.code == canonical)).one_or_none()
    if u is None:
        raise Invalid("UNKNOWN_UNIT", f"Unit {code} does not exist", {"unit": "Create it in Units of measure first"})
    return u


def create_item(ctx: Ctx, data: ItemIn) -> Item:
    db = ctx.db
    if db.scalar(select(func.count()).select_from(Item).where(Item.code == data.code)):
        raise Conflict("ITEM_CODE_IN_USE", f"Item code {data.code} already exists", {"code": "Already used"})
    base = unit_by_code(ctx, data.base_unit)
    variants = data.variants or [VariantIn()]
    given = [v.barcode for v in variants if v.barcode] + [p.barcode for p in data.packs if p.barcode]
    for code in given:
        if err := check_barcode(code):
            raise Invalid("BAD_BARCODE", f"{code}: {err}", {"barcode": err})
    if len(given) != len(set(given)):
        raise Invalid("DUPLICATE_BARCODE", "The same barcode is used twice in this item", {"barcode": "Duplicate"})
    if used := barcode_in_use(ctx, given):
        raise Conflict("BARCODE_IN_USE", f"Barcode already used by another item: {', '.join(sorted(used))}", {"barcode": "Already used"})

    item = Item(
        tenant_id=ctx.tenant_id, code=data.code, name=data.name, category=data.category, brand=data.brand, hsn=data.hsn,
        tax_rate=data.tax_rate, base_unit_id=base.id, mrp=money(data.mrp), wholesale_price=money(data.wholesale_price) if data.wholesale_price is not None else None,
    )
    db.add(item)
    db.flush()
    for v in variants:
        parts = [data.code] + [p.upper().replace(" ", "")[:5] for p in (v.colour, v.size) if p]
        barcode = v.barcode or (next_barcode(ctx) if data.generate_barcodes else None)
        db.add(ItemVariant(tenant_id=ctx.tenant_id, item_id=item.id, sku="-".join(parts), size=v.size, colour=v.colour, barcode=barcode))
        db.flush()
    for p in data.packs:
        unit = unit_by_code(ctx, p.unit_code)
        if p.factor <= 0:
            raise Invalid("BAD_FACTOR", "Pack size must be more than 0", {"packs": "Invalid factor"})
        db.add(ItemUnit(tenant_id=ctx.tenant_id, item_id=item.id, unit_id=unit.id, factor=p.factor, barcode=p.barcode))
    db.flush()
    audit(ctx, "create", "item", item.id, f"Item {data.code} with {len(variants)} variant(s)")
    return item


def lookup_barcode(ctx: Ctx, code: str) -> dict | None:
    """Scan at POS/GRN: finds a variant barcode or a pack barcode (Box/Carton) and returns the unit to use."""
    db = ctx.db
    v = db.scalars(select(ItemVariant).where(ItemVariant.barcode == code)).one_or_none()
    if v:
        item = db.get(Item, v.item_id)
        return {"variant_id": v.id, "item_id": item.id, "name": item.name, "sku": v.sku, "unit_id": item.base_unit_id, "factor": Decimal("1"), "mrp": item.mrp}
    iu = db.scalars(select(ItemUnit).where(ItemUnit.barcode == code)).one_or_none()
    if iu:
        item = db.get(Item, iu.item_id)
        first = db.scalars(select(ItemVariant).where(ItemVariant.item_id == item.id).order_by(ItemVariant.sku).limit(1)).one()
        return {"variant_id": first.id, "item_id": item.id, "name": item.name, "sku": first.sku, "unit_id": iu.unit_id, "factor": iu.factor, "mrp": item.mrp * iu.factor}
    return None


def search_items(ctx: Ctx, q: str | None, limit: int, offset: int) -> tuple[int, list[tuple[Item, list[ItemVariant]]]]:
    stmt = select(Item)
    if q:
        like = f"%{q.lower()}%"
        sub = select(ItemVariant.item_id).where(or_(func.lower(ItemVariant.sku).like(like), ItemVariant.barcode == q))
        stmt = stmt.where(or_(func.lower(Item.name).like(like), func.lower(Item.code).like(like), Item.id.in_(sub)))
    total = ctx.db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    items = ctx.db.scalars(stmt.order_by(Item.name).limit(limit).offset(offset)).all()
    out = []
    for it in items:
        out.append((it, list(ctx.db.scalars(select(ItemVariant).where(ItemVariant.item_id == it.id).order_by(ItemVariant.sku)).all())))
    return total, out


# ---- Import (Excel / existing database rows) --------------------------------------------

@dataclass
class ImportRow:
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


def _dec(v: str | None) -> Decimal | None:
    if v in (None, ""):
        return None
    try:
        return Decimal(str(v).replace(",", ""))
    except InvalidOperation:
        return None


def check_import(ctx: Ctx, rows: list[ImportRow]) -> dict:
    """Dry run: nothing is saved. Returns ready / problem rows, like the import screen's “Check rows” step."""
    problems: list[dict] = []
    fixes: list[dict] = []
    seen: dict[str, int] = {}
    existing_codes = set(ctx.db.scalars(select(Item.code).where(Item.code.in_({r.code for r in rows}))).all())
    used = barcode_in_use(ctx, [r.barcode for r in rows if r.barcode])
    units = {u.code for u in ctx.db.scalars(select(Unit)).all()}
    for r in rows:
        if not r.code or not r.name:
            problems.append({"row": r.row, "problem": "Item code and name are required"})
            continue
        if r.barcode:
            if err := check_barcode(r.barcode):
                problems.append({"row": r.row, "problem": err})
                continue
            if r.barcode in seen:
                problems.append({"row": r.row, "problem": f"Same barcode as row {seen[r.barcode]}"})
                continue
            if r.barcode in used:
                problems.append({"row": r.row, "problem": "Barcode already belongs to another item"})
                continue
            seen[r.barcode] = r.row
        else:
            fixes.append({"row": r.row, "fix": "No barcode – one will be generated (EAN-13)"})
        canonical = UNIT_ALIASES.get(r.unit.strip().lower(), r.unit.strip().upper())
        if canonical not in units:
            problems.append({"row": r.row, "problem": f"Unknown unit “{r.unit}”"})
            continue
        if canonical != r.unit.strip().upper():
            fixes.append({"row": r.row, "fix": f"Unit “{r.unit}” matched to {canonical}"})
        if r.mrp is not None and _dec(r.mrp) is None:
            problems.append({"row": r.row, "problem": "MRP is not a number"})
            continue
    bad = {p["row"] for p in problems}
    return {
        "rows": len(rows), "ready": len([r for r in rows if r.row not in bad]), "problems": problems, "fixes": fixes,
        "existing_items": sorted(existing_codes),
    }


def commit_import(ctx: Ctx, rows: list[ImportRow]) -> dict:
    """Import rows that pass the check. Rows with the same item code become variants of one item."""
    report = check_import(ctx, rows)
    bad = {p["row"] for p in report["problems"]}
    groups: dict[str, list[ImportRow]] = {}
    for r in rows:
        if r.row not in bad and r.code not in report["existing_items"]:
            groups.setdefault(r.code, []).append(r)
    created = 0
    for code, rs in groups.items():
        first = rs[0]
        create_item(ctx, ItemIn(
            code=code, name=first.name, base_unit=first.unit, hsn=first.hsn, mrp=_dec(first.mrp) or Decimal("0"),
            tax_rate=_dec(first.tax_rate) or Decimal("5"),
            variants=[VariantIn(size=r.size, colour=r.colour, barcode=r.barcode) for r in rs],
        ))
        created += 1
    audit(ctx, "import", "item", None, f"Imported {created} items from {len(rows)} rows")
    return {**report, "items_created": created, "skipped_existing": report["existing_items"]}
