"""Demo data matching the UI design: ABC Retail Group / ABC Clothing, Kochi.

    python -m app.seed            # creates tenant 'abc-retail' (skips if it exists)

Sign in with account `abc-retail`, email `anil@abcretail.in`, password from ERP_SEED_PASSWORD (default: Demo@12345).
"""

import os
from datetime import date
from decimal import Decimal as D

from sqlalchemy import select

from app.core.db import SessionLocal, set_tenant
from app.core.deps import Ctx
from app.models import Party, Role, Tenant
from app.services import items as isvc
from app.services import purchase as psvc
from app.services import sales as ssvc
from app.services.onboarding import add_user, create_tenant


def run() -> None:
    password = os.environ.get("ERP_SEED_PASSWORD") or ""
    if not password:
        if os.environ.get("ERP_ENVIRONMENT") == "production":
            print("Demo data skipped: set ERP_SEED_PASSWORD (12+ characters) to create the demo company on a public server.")
            return
        password = "Demo@12345"
    if os.environ.get("ERP_ENVIRONMENT") == "production" and len(password) < 12:
        print("Demo data skipped: ERP_SEED_PASSWORD must be at least 12 characters on a public server.")
        return
    with SessionLocal() as db, db.begin():
        if db.scalars(select(Tenant).where(Tenant.slug == "abc-retail")).one_or_none():
            print("Tenant abc-retail already exists – nothing to do.")
            return
        nt = create_tenant(db, slug="abc-retail", name="ABC Retail Group", company_name="ABC Clothing Pvt Ltd", gstin="32ABCCA1234F1Z5",
                           owner_email="anil@abcretail.in", owner_name="Anil Raj", owner_password=password)
        add_user(db, nt.tenant.id, email="meera@abcretail.in", name="Meera K", password=password, role_code="cashier")
        role = db.get(Role, nt.owner.role_id)
        ctx = Ctx(db=db, user=nt.owner, tenant_id=nt.tenant.id, company_id=nt.company.id, permissions=list(role.permissions))
        set_tenant(db, nt.tenant.id)
        main, store = nt.warehouses

        shirt = isvc.create_item(ctx, isvc.ItemIn(code="SHR-001", name="Cotton Shirt", category="Men › Shirts", brand="Urban Thread", hsn="6205", mrp=D("899"), wholesale_price=D("680"),
                                                  variants=[isvc.VariantIn(size=s, colour=c) for c in ("White", "Black") for s in ("M", "L", "XL")],
                                                  packs=[isvc.PackIn("BOX", D("6")), isvc.PackIn("CTN", D("24"))]))
        polo = isvc.create_item(ctx, isvc.ItemIn(code="POL-021", name="Polo T-shirt", category="Men › T-shirts", hsn="6105", mrp=D("649"), wholesale_price=D("490"),
                                                 variants=[isvc.VariantIn(size="M", colour="Black", barcode="8901234560037"), isvc.VariantIn(size="L", colour="Black")]))
        kurti = isvc.create_item(ctx, isvc.ItemIn(code="KRT-022", name="Printed Kurti", category="Women › Kurtis", hsn="6204", mrp=D("749"), wholesale_price=D("560"),
                                                  variants=[isvc.VariantIn(size=s, colour="Maroon") for s in ("S", "M", "L")]))

        def party(code, name, kind, gstin=None, limit=None, terms=0):
            p = Party(tenant_id=ctx.tenant_id, code=code, name=name, kind=kind, gstin=gstin, state_code=gstin[:2] if gstin else None, credit_limit=limit, payment_terms_days=terms)
            db.add(p)
            db.flush()
            return p

        fashion = party("CUS-0042", "Fashion Hub Traders", "customer", "32ABCDE1234F1Z5", D("200000"), 30)
        party("CUS-0043", "Style Point", "customer", "32AAACS5521K1Z2", D("100000"), 30)
        tirupur = party("SUP-0011", "Tirupur Knits", "supplier", "33AAKCT4521M1ZQ", terms=45)

        from app.models import ItemVariant

        def variants(item):
            return db.scalars(select(ItemVariant).where(ItemVariant.item_id == item.id).order_by(ItemVariant.sku)).all()

        today = date.today()
        grn = psvc.create_grn(ctx, warehouse_id=main.id, supplier_id=tirupur.id, receipt_date=today, supplier_ref="TK/2211",
                              lines=[psvc.GrnLineIn(v.id, D("40"), D("410")) for v in variants(shirt)] + [psvc.GrnLineIn(v.id, D("60"), D("320")) for v in variants(polo)] + [psvc.GrnLineIn(v.id, D("30"), D("380")) for v in variants(kurti)])
        psvc.post_grn(ctx, grn)
        counter = psvc.create_grn(ctx, warehouse_id=store.id, supplier_id=tirupur.id, receipt_date=today, supplier_ref="TK/2212",  # stock at the shop counter for POS
                                  lines=[psvc.GrnLineIn(v.id, D("8"), D("410")) for v in variants(shirt)] + [psvc.GrnLineIn(v.id, D("12"), D("320")) for v in variants(polo)] + [psvc.GrnLineIn(v.id, D("6"), D("380")) for v in variants(kurti)])
        psvc.post_grn(ctx, counter)

        inv = ssvc.create_invoice(ctx, branch_id=nt.branch.id, warehouse_id=main.id, customer_id=fashion.id, invoice_date=today, payment_mode="credit",
                                  lines=[ssvc.LineIn(variants(shirt)[0].id, D("12")), ssvc.LineIn(variants(kurti)[1].id, D("8"))])
        ssvc.post_invoice(ctx, inv)
        pos = ssvc.create_invoice(ctx, branch_id=nt.branch.id, warehouse_id=main.id, customer_id=None, invoice_date=today, payment_mode="upi", prices_include_tax=True,
                                  lines=[ssvc.LineIn(variants(polo)[0].id, D("2"))], client_ref="seed-pos-0001")
        ssvc.post_invoice(ctx, pos)
        print(f"Seeded tenant abc-retail · sign in as anil@abcretail.in · {store.name} and {main.name} ready")


if __name__ == "__main__":
    run()
