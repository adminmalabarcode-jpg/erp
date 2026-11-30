"""Read endpoints used by the web screens: journals, receipts, GRNs, party statements."""

from decimal import Decimal as D

import pytest

from tests.conftest import today

pytestmark = pytest.mark.db


def _sell_on_credit(t, qty="2"):
    item = t.item("LST-1", wholesale="1000")
    v = item["variants"][0]
    t.stock_in(v["id"], "10", "600")
    customer = t.party("CUS-LST", "customer")
    inv = t.post("/sales/invoices", {"branch_id": str(t.branch_id), "warehouse_id": str(t.main_wh), "customer_id": customer,
                                     "invoice_date": today(), "lines": [{"variant_id": v["id"], "quantity": qty}]}).json()
    t.post(f"/sales/invoices/{inv['id']}/post")
    return customer


def test_customer_statement_and_receipts(tenant):
    customer = _sell_on_credit(tenant)
    tenant.post("/sales/receipts", {"customer_id": customer, "amount": "500", "mode": "cash", "on": today(), "reference": "counter"})
    st = tenant.get(f"/parties/{customer}/ledger").json()
    assert [D(l["balance"]) for l in st["lines"]] == [D("2100.00"), D("1600.00")]
    assert D(st["balance"]) == D("1600.00")
    receipts = tenant.get("/sales/receipts").json()
    assert len(receipts) == 1 and receipts[0]["customer_id"] == customer and receipts[0]["mode"] == "Cash" and D(receipts[0]["amount"]) == D("500.00")


def test_supplier_statement_and_grn_list(tenant):
    item = tenant.item("LST-2")
    tenant.stock_in(item["variants"][0]["id"], "12", "50")
    grns = tenant.get("/purchase/grns").json()
    assert len(grns) == 1 and grns[0]["status"] == "posted" and D(grns[0]["received_qty"]) == 12 and grns[0]["supplier"]
    st = tenant.get(f"/parties/{grns[0]['supplier_id']}/ledger").json()
    assert D(st["balance"]) == D("600.00")


def test_journal_list_and_detail(tenant):
    _sell_on_credit(tenant)
    page = tenant.get("/finance/journals").json()
    assert page["total"] >= 2
    sale = next(e for e in page["items"] if e["source_type"] == "sales_invoice")
    assert D(sale["debit"]) == D(sale["credit"]) and D(sale["debit"]) > 0
    detail = tenant.get(f"/finance/journals/{sale['id']}").json()
    assert {l["account_code"] for l in detail["lines"]} >= {"1200", "4100", "2200"}
    assert tenant.get("/finance/journals?source_type=manual").json()["total"] == 0


def test_cannot_read_other_tenants_statement(make_tenant):
    a, b = make_tenant(), make_tenant()
    customer = a.party("CUS-X", "customer")
    assert b.get(f"/parties/{customer}/ledger").status_code == 404
