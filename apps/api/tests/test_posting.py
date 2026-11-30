"""Posting engine: stock + journals stay consistent (plan §18.2 critical scenarios)."""

import uuid
from concurrent.futures import ThreadPoolExecutor
from decimal import Decimal as D

import pytest

from tests.conftest import today

pytestmark = pytest.mark.db


def tb(t):
    r = t.get("/finance/trial-balance").json()
    assert r["balanced"], r
    return {row["code"]: (D(row["debit"]), D(row["credit"])) for row in r["rows"]}


def test_grn_weighted_average_and_journal(tenant):
    item = tenant.item("GRN-1")
    v = item["variants"][0]
    tenant.stock_in(v["id"], "100", "400")
    tenant.stock_in(v["id"], "50", "430")
    bal = [b for b in tenant.get("/inventory/balances").json() if b["sku"] == v["sku"]][0]
    assert D(bal["on_hand"]) == 150 and D(bal["avg_cost"]) == D("410.0000")
    accounts = tb(tenant)
    assert accounts["1300"] == (D("61500.00"), 0)  # inventory 40,000 + 21,500
    assert accounts["2110"] == (0, D("61500.00"))  # goods received not invoiced


def test_carton_purchase_converts_to_pieces(tenant):
    item = tenant.item("CTN-1", packs=[{"unit_code": "CTN", "factor": "24"}])
    units = {u["code"]: u["id"] for u in tenant.get("/units").json()}
    supplier = tenant.party("SUP-C", "supplier")
    g = tenant.post("/purchase/grns", {"warehouse_id": str(tenant.main_wh), "supplier_id": supplier, "receipt_date": today(),
                                       "lines": [{"variant_id": item["variants"][0]["id"], "quantity": "2", "unit_cost": "9840", "unit_id": units["CTN"]}]}).json()
    tenant.post(f"/purchase/grns/{g['id']}/post")
    bal = [b for b in tenant.get("/inventory/balances").json() if b["sku"] == item["variants"][0]["sku"]][0]
    assert D(bal["on_hand"]) == 48 and D(bal["avg_cost"]) == D("410.0000")


def test_credit_sale_posts_stock_ar_gst_and_cogs(tenant):
    item = tenant.item("SALE-1", wholesale="1050")
    v = item["variants"][0]
    tenant.stock_in(v["id"], "20", "700")
    customer = tenant.party("CUS-1", "customer", credit_limit="500000")
    inv = tenant.post("/sales/invoices", {"branch_id": str(tenant.branch_id), "warehouse_id": str(tenant.main_wh), "customer_id": customer,
                                          "invoice_date": today(), "lines": [{"variant_id": v["id"], "quantity": "10"}]}).json()
    assert inv["status"] == "draft" and D(inv["taxable_total"]) == D("10500.00") and D(inv["grand_total"]) == D("11025.00")
    posted = tenant.post(f"/sales/invoices/{inv['id']}/post").json()
    assert posted["status"] == "posted" and posted["number"] == "INV-0001" and D(posted["cost_total"]) == D("7000.00")
    assert tenant.on_hand(v["sku"]) == 10
    accounts = tb(tenant)
    assert accounts["1200"] == (D("11025.00"), 0)  # receivable
    assert accounts["4100"] == (0, D("10500.00"))  # sales
    assert accounts["2200"] == (0, D("525.00"))  # output GST
    assert accounts["5100"] == (D("7000.00"), 0)  # cost of goods sold
    customers = {p["id"]: p for p in tenant.get("/parties?kind=customer").json()}
    assert D(customers[customer]["balance"]) == D("11025.00")
    again = tenant.post(f"/sales/invoices/{inv['id']}/post")
    assert again.status_code == 409 and again.json()["error"]["code"] == "ALREADY_POSTED"


def test_not_enough_stock_rolls_back_everything(tenant):
    item = tenant.item("LOW-1")
    v = item["variants"][0]
    tenant.stock_in(v["id"], "3", "100")
    customer = tenant.party("CUS-L", "customer")
    inv = tenant.post("/sales/invoices", {"branch_id": str(tenant.branch_id), "warehouse_id": str(tenant.main_wh), "customer_id": customer,
                                          "invoice_date": today(), "lines": [{"variant_id": v["id"], "quantity": "5"}]}).json()
    r = tenant.post(f"/sales/invoices/{inv['id']}/post")
    assert r.status_code == 409 and r.json()["error"]["code"] == "INSUFFICIENT_STOCK"
    assert tenant.on_hand(v["sku"]) == 3
    assert tenant.get(f"/sales/invoices/{inv['id']}").json()["status"] == "draft"
    assert "1200" not in tb(tenant)


def test_credit_limit_needs_approval_by_someone_else(tenant):
    manager = tenant.add_user(f"manager@{tenant.slug}.example.com", "branch_manager")
    item = tenant.item("CRD-1", wholesale="1000")
    v = item["variants"][0]
    tenant.stock_in(v["id"], "10", "600")
    customer = tenant.party("CUS-C", "customer", credit_limit="5000")
    inv = tenant.post("/sales/invoices", {"branch_id": str(tenant.branch_id), "warehouse_id": str(tenant.main_wh), "customer_id": customer,
                                          "invoice_date": today(), "lines": [{"variant_id": v["id"], "quantity": "6"}]}).json()
    held = tenant.post(f"/sales/invoices/{inv['id']}/post").json()
    assert held["status"] == "pending_approval"
    assert any(r.startswith("Credit limit exceeded by 1300.00") for r in held["approval_reasons"])
    assert tenant.on_hand(v["sku"]) == 10  # nothing moved yet

    own = tenant.post(f"/sales/invoices/{inv['id']}/approve")
    assert own.status_code == 403  # creator cannot approve their own invoice
    ok = tenant.post(f"/sales/invoices/{inv['id']}/approve", headers=manager)
    assert ok.status_code == 200 and ok.json()["status"] == "approved"
    posted = tenant.post(f"/sales/invoices/{inv['id']}/post").json()
    assert posted["status"] == "posted" and tenant.on_hand(v["sku"]) == 4


def test_pos_checkout_is_idempotent(tenant):
    item = tenant.item("POS-1", mrp="899")
    v = item["variants"][0]
    tenant.stock_in(v["id"], "5", "410")
    body = {"client_ref": uuid.uuid4().hex, "branch_id": str(tenant.branch_id), "warehouse_id": str(tenant.main_wh), "payment_mode": "upi",
            "lines": [{"variant_id": v["id"], "quantity": "2"}]}
    first = tenant.post("/sales/pos-checkout", body).json()
    second = tenant.post("/sales/pos-checkout", body).json()
    assert first["id"] == second["id"] and second["replayed"] is True
    assert D(first["grand_total"]) == D("1798.00")  # MRP includes GST
    assert tenant.on_hand(v["sku"]) == 3
    assert tb(tenant)["1110"][0] == D("1798.00")  # UPI → bank


def test_last_piece_cannot_be_sold_twice(tenant):
    item = tenant.item("LAST-1")
    v = item["variants"][0]
    tenant.stock_in(v["id"], "1", "100")

    def buy(_):
        return tenant.post("/sales/pos-checkout", {"client_ref": uuid.uuid4().hex, "branch_id": str(tenant.branch_id), "warehouse_id": str(tenant.main_wh),
                                                   "payment_mode": "cash", "lines": [{"variant_id": v["id"], "quantity": "1"}]}).status_code

    with ThreadPoolExecutor(max_workers=2) as pool:
        codes = sorted(pool.map(buy, range(2)))
    assert codes == [200, 409]
    assert tenant.on_hand(v["sku"]) == 0


def test_receipt_reduces_receivable(tenant):
    item = tenant.item("RCV-1", wholesale="1000")
    v = item["variants"][0]
    tenant.stock_in(v["id"], "5", "500")
    customer = tenant.party("CUS-R", "customer")
    inv = tenant.post("/sales/invoices", {"branch_id": str(tenant.branch_id), "warehouse_id": str(tenant.main_wh), "customer_id": customer,
                                          "invoice_date": today(), "lines": [{"variant_id": v["id"], "quantity": "2"}]}).json()
    tenant.post(f"/sales/invoices/{inv['id']}/post")
    assert tenant.post("/sales/receipts", {"customer_id": customer, "amount": "1000", "mode": "bank", "on": today()}).status_code == 201
    customers = {p["id"]: p for p in tenant.get("/parties?kind=customer").json()}
    assert D(customers[customer]["balance"]) == D("1100.00")


def test_ledgers_are_immutable_and_reversals_balance(tenant):
    accounts = {a["code"]: a["id"] for a in tenant.get("/finance/accounts").json()}
    jv = tenant.post("/finance/journals", {"entry_date": today(), "narration": "Electricity", "lines": [
        {"account_id": accounts["5400"], "debit": "9800"}, {"account_id": accounts["1110"], "credit": "9800"}]})
    assert jv.status_code == 201, jv.text
    unbalanced = tenant.post("/finance/journals", {"entry_date": today(), "narration": "Oops", "lines": [
        {"account_id": accounts["5400"], "debit": "10"}, {"account_id": accounts["1110"], "credit": "9"}]})
    assert unbalanced.status_code == 422 and unbalanced.json()["error"]["code"] == "JOURNAL_NOT_BALANCED"
    control = tenant.post("/finance/journals", {"entry_date": today(), "narration": "Sneaky", "lines": [
        {"account_id": accounts["1200"], "debit": "10"}, {"account_id": accounts["1110"], "credit": "10"}]})
    assert control.status_code == 422 and control.json()["error"]["code"] == "CONTROL_ACCOUNT"

    from sqlalchemy import text

    from app.core.db import SessionLocal, set_tenant

    with SessionLocal() as db:
        with pytest.raises(Exception, match="immutable"):
            with db.begin():
                set_tenant(db, tenant.tenant_id)
                db.execute(text("update journal_lines set debit = debit + 1"))

    rev = tenant.post(f"/finance/journals/{jv.json()['id']}/reverse", {"on": today(), "reason": "Wrong month"})
    assert rev.status_code == 200
    assert "5400" not in tb(tenant)
    assert tenant.post(f"/finance/journals/{jv.json()['id']}/reverse", {"on": today(), "reason": "again"}).status_code == 422


def test_closed_period_rejects_posting(tenant):
    from app.core.db import SessionLocal, set_tenant
    from app.models import FiscalPeriod
    from sqlalchemy import select

    with SessionLocal() as db, db.begin():
        set_tenant(db, tenant.tenant_id)
        first = db.scalars(select(FiscalPeriod).order_by(FiscalPeriod.starts_on)).first()
        first.status = "closed"
        closed_day = first.starts_on.isoformat()
    accounts = {a["code"]: a["id"] for a in tenant.get("/finance/accounts").json()}
    r = tenant.post("/finance/journals", {"entry_date": closed_day, "narration": "Late", "lines": [
        {"account_id": accounts["5200"], "debit": "100"}, {"account_id": accounts["1100"], "credit": "100"}]})
    assert r.status_code == 422 and r.json()["error"]["code"] == "PERIOD_CLOSED"


def test_dashboard_summary(tenant):
    item = tenant.item("DSH-1", mrp="500")
    tenant.stock_in(item["variants"][0]["id"], "4", "200")
    tenant.post("/sales/pos-checkout", {"client_ref": uuid.uuid4().hex, "branch_id": str(tenant.branch_id), "warehouse_id": str(tenant.main_wh), "payment_mode": "cash",
                                        "lines": [{"variant_id": item["variants"][0]["id"], "quantity": "1"}]})
    s = tenant.get("/dashboard/summary").json()
    assert D(s["sales_today"]) == D("500.00") and D(s["cash_and_bank"]) == D("500.00")
    assert D(s["stock_value"]) == D("600.00") and D(s["payables"]) == D("800.00")
