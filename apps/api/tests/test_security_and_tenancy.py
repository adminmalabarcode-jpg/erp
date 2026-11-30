"""Tenant isolation, login and permissions (plan §18.2 – 'Tenant A cannot read or modify Tenant B records')."""

import uuid

import pytest

from tests.conftest import PASSWORD, today

pytestmark = pytest.mark.db


def test_app_role_is_not_superuser(migrated):
    from sqlalchemy import text

    from app.core.db import engine

    with engine.connect() as c:
        assert c.execute(text("select rolsuper or rolbypassrls from pg_roles where rolname = current_user")).scalar() is False


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_login_rules(tenant, client):
    bad = client.post("/api/v1/auth/login", json={"tenant": tenant.slug, "email": f"owner@{tenant.slug}.example.com", "password": "wrong"})
    assert bad.status_code == 401 and bad.json()["error"]["code"] == "UNAUTHORIZED"
    other = client.post("/api/v1/auth/login", json={"tenant": "no-such-tenant", "email": f"owner@{tenant.slug}.example.com", "password": PASSWORD})
    assert other.status_code == 401
    assert client.get("/api/v1/items").status_code == 401
    assert client.get("/api/v1/items", headers={"Authorization": "Bearer not-a-token"}).status_code == 401
    me = tenant.get("/auth/me").json()
    assert me["permissions"] == ["*"]


def test_tenant_cannot_see_or_use_another_tenants_data(make_tenant):
    a, b = make_tenant(), make_tenant()
    item = a.item("ISO-1")
    vid = item["variants"][0]["id"]
    a.stock_in(vid, "10", "100")

    assert b.get("/items").json()["total"] == 0
    assert b.get(f"/items/barcode/{item['variants'][0]['barcode']}").status_code == 404
    assert b.get("/inventory/balances").json() == []
    assert b.get("/purchase/grns").json() == []

    # B tries to sell A's item from A's warehouse: both ids are invisible to B.
    r = b.post("/sales/pos-checkout", {"client_ref": uuid.uuid4().hex, "branch_id": str(a.branch_id), "warehouse_id": str(a.main_wh), "payment_mode": "cash",
                                       "lines": [{"variant_id": vid, "quantity": "1"}]})
    assert r.status_code == 422
    assert a.on_hand(item["variants"][0]["sku"]) == 10


def test_row_level_security_in_the_database(make_tenant):
    from sqlalchemy import select

    from app.core.db import SessionLocal, set_tenant
    from app.models import Item, ItemVariant

    a, b = make_tenant(), make_tenant()
    a.item("RLS-1")
    with SessionLocal() as db, db.begin():
        assert db.scalars(select(Item)).all() == []  # no tenant context → nothing visible
        set_tenant(db, b.tenant_id)
        assert db.scalars(select(Item)).all() == []
        set_tenant(db, a.tenant_id)
        a_item = db.scalars(select(Item)).one()

    # Even with a known id, tenant B cannot attach a row to tenant A's item (RLS + tenant-aware foreign key).
    with SessionLocal() as db:
        with pytest.raises(Exception):
            with db.begin():
                set_tenant(db, b.tenant_id)
                db.add(ItemVariant(tenant_id=b.tenant_id, item_id=a_item.id, sku="HACK-1"))
                db.flush()
        with pytest.raises(Exception):
            with db.begin():
                set_tenant(db, b.tenant_id)
                db.add(ItemVariant(tenant_id=a.tenant_id, item_id=a_item.id, sku="HACK-2"))  # writing as another tenant
                db.flush()


def test_permissions_are_enforced_server_side(tenant):
    cashier = tenant.add_user(f"cashier@{tenant.slug}.example.com", "cashier")
    supplier = tenant.party("SUP-P", "supplier")
    item = tenant.item("PERM-1")
    r = tenant.post("/purchase/grns", {"warehouse_id": str(tenant.main_wh), "supplier_id": supplier, "receipt_date": today(),
                                       "lines": [{"variant_id": item["variants"][0]["id"], "quantity": "1", "unit_cost": "1"}]}, headers=cashier)
    assert r.status_code == 403 and r.json()["error"]["code"] == "FORBIDDEN"
    assert tenant.post("/finance/journals", {"entry_date": today(), "narration": "x", "lines": []}, headers=cashier).status_code in (403, 422)
    assert tenant.get("/finance/trial-balance", headers=cashier).status_code == 403


def test_platform_registration_needs_key(client):
    r = client.post("/api/v1/platform/tenants", json={"slug": "x-co", "name": "X", "company_name": "X", "owner_email": "a@b.co", "owner_name": "A", "owner_password": "long-password-1"})
    assert r.status_code == 403
