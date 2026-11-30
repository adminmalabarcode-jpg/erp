"""Integration test fixtures. Needs a real PostgreSQL (ERP_DATABASE_URL) reached as a NON-superuser role."""

import os
import uuid
from dataclasses import dataclass
from decimal import Decimal

import pytest

DB_TESTS = bool(os.environ.get("ERP_DATABASE_URL"))
PASSWORD = "Test-Password-123"


def pytest_collection_modifyitems(config, items):
    if DB_TESTS:
        return
    skip = pytest.mark.skip(reason="ERP_DATABASE_URL not set – database tests run in CI")
    for item in items:
        if "db" in item.keywords:
            item.add_marker(skip)


@pytest.fixture(scope="session")
def migrated():
    from alembic import command
    from alembic.config import Config

    command.upgrade(Config(os.path.join(os.path.dirname(__file__), "..", "alembic.ini")), "head")
    return True


@pytest.fixture(scope="session")
def client(migrated):
    from fastapi.testclient import TestClient

    from app.main import app

    return TestClient(app)


@dataclass
class T:
    """A freshly onboarded tenant with handy ids and auth headers."""

    slug: str
    tenant_id: uuid.UUID
    company_id: uuid.UUID
    branch_id: uuid.UUID
    main_wh: uuid.UUID
    store_wh: uuid.UUID
    owner_id: uuid.UUID
    headers: dict
    client: object

    def login(self, email: str) -> dict:
        r = self.client.post("/api/v1/auth/login", json={"tenant": self.slug, "email": email, "password": PASSWORD})
        assert r.status_code == 200, r.text
        return {"Authorization": f"Bearer {r.json()['access_token']}"}

    def get(self, path, headers=None, **kw):
        return self.client.get(f"/api/v1{path}", headers=headers or self.headers, **kw)

    def post(self, path, json=None, headers=None):
        return self.client.post(f"/api/v1{path}", json=json, headers=headers or self.headers)

    def add_user(self, email: str, role: str) -> dict:
        from app.core.db import SessionLocal
        from app.services.onboarding import add_user

        with SessionLocal() as db, db.begin():
            add_user(db, self.tenant_id, email=email, name=email.split("@")[0], password=PASSWORD, role_code=role)
        return self.login(email)

    def item(self, code: str, mrp="899", wholesale="680", sizes=("M",), colours=("Black",), packs=()) -> dict:
        r = self.post("/items", {"code": code, "name": f"Item {code}", "hsn": "6205", "mrp": mrp, "wholesale_price": wholesale,
                                 "sizes": list(sizes), "colours": list(colours), "packs": list(packs)})
        assert r.status_code == 201, r.text
        return r.json()

    def party(self, code: str, kind: str, credit_limit: str | None = None) -> str:
        r = self.post("/parties", {"code": code, "name": f"Party {code}", "kind": kind, "credit_limit": credit_limit, "payment_terms_days": 30})
        assert r.status_code == 201, r.text
        return r.json()["id"]

    def stock_in(self, variant_id: str, qty: str, cost: str, supplier: str | None = None, on: str | None = None) -> dict:
        supplier = supplier or self.party(f"S{uuid.uuid4().hex[:6]}", "supplier")
        r = self.post("/purchase/grns", {"warehouse_id": str(self.main_wh), "supplier_id": supplier, "receipt_date": on or today(),
                                         "lines": [{"variant_id": variant_id, "quantity": qty, "unit_cost": cost}]})
        assert r.status_code == 201, r.text
        p = self.post(f"/purchase/grns/{r.json()['id']}/post")
        assert p.status_code == 200, p.text
        return p.json()

    def on_hand(self, sku: str) -> Decimal:
        rows = [b for b in self.get("/inventory/balances").json() if b["sku"] == sku and b["warehouse"] == "Main Warehouse"]
        return Decimal(rows[0]["on_hand"]) if rows else Decimal("0")


def today() -> str:
    from datetime import date

    return date.today().isoformat()


@pytest.fixture
def make_tenant(client):
    from app.core.db import SessionLocal
    from app.services.onboarding import create_tenant

    def make() -> T:
        slug = f"t-{uuid.uuid4().hex[:10]}"
        email = f"owner@{slug}.example.com"
        with SessionLocal() as db, db.begin():
            nt = create_tenant(db, slug=slug, name=f"Tenant {slug}", company_name=f"{slug} Pvt Ltd", gstin=None,
                               owner_email=email, owner_name="Owner", owner_password=PASSWORD)
            ids = (nt.tenant.id, nt.company.id, nt.branch.id, nt.warehouses[0].id, nt.warehouses[1].id, nt.owner.id)
        t = T(slug, *ids, headers={}, client=client)
        t.headers = t.login(email)
        return t

    return make


@pytest.fixture
def tenant(make_tenant) -> T:
    return make_tenant()
