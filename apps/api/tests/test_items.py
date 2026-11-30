"""Items, variants, barcodes and import (plan §24.3 – size/colour variants, barcode scan)."""

import pytest

from app.domain.calc import is_valid_ean13

pytestmark = pytest.mark.db


def test_size_colour_matrix_gets_unique_valid_barcodes(tenant):
    item = tenant.item("MAT-1", sizes=("S", "M", "L"), colours=("Black", "White"))
    codes = [v["barcode"] for v in item["variants"]]
    assert len(item["variants"]) == 6
    assert len(set(codes)) == 6 and all(is_valid_ean13(c) for c in codes)
    assert {v["sku"] for v in item["variants"]} >= {"MAT-1-BLACK-S", "MAT-1-WHITE-L"}


def test_barcode_rules(tenant):
    first = tenant.item("BC-1")
    used = first["variants"][0]["barcode"]
    dup = tenant.post("/items", {"code": "BC-2", "name": "Dup", "variants": [{"size": "M", "barcode": used}]})
    assert dup.status_code == 409 and dup.json()["error"]["code"] == "BARCODE_IN_USE"
    bad = tenant.post("/items", {"code": "BC-3", "name": "Bad", "variants": [{"size": "M", "barcode": "8901234560030"}]})
    assert bad.status_code == 422 and bad.json()["error"]["code"] == "BAD_BARCODE"
    same_code = tenant.post("/items", {"code": "BC-1", "name": "Again"})
    assert same_code.status_code == 409


def test_scan_variant_and_carton_barcode(tenant):
    item = tenant.item("SCAN-1", packs=[{"unit_code": "CTN", "factor": "24", "barcode": "8901234560023"}])
    v = item["variants"][0]
    hit = tenant.get(f"/items/barcode/{v['barcode']}").json()
    assert hit["variant_id"] == v["id"] and hit["factor"] == "1"
    carton = tenant.get("/items/barcode/8901234560023").json()
    assert carton["factor"] == "24.000" and carton["variant_id"] == v["id"]


def test_import_check_then_commit(tenant):
    rows = [
        {"row": 2, "code": "IMP-1", "name": "Shirt", "barcode": "4006381333931", "size": "M", "unit": "Nos", "mrp": "899"},
        {"row": 3, "code": "IMP-1", "name": "Shirt", "barcode": "4006381333931", "size": "L", "unit": "Pcs", "mrp": "899"},
        {"row": 4, "code": "IMP-2", "name": "Tee", "barcode": None, "unit": "Pcs", "mrp": "349"},
        {"row": 5, "code": "IMP-3", "name": "Belt", "unit": "Bag", "mrp": "499"},
        {"row": 6, "code": "IMP-4", "name": "Cap", "barcode": "8901234560030", "unit": "Pcs"},
    ]
    check = tenant.post("/items/import/check", {"rows": rows}).json()
    problems = {p["row"]: p["problem"] for p in check["problems"]}
    assert set(problems) == {3, 5, 6}
    assert "Same barcode as row 2" in problems[3]
    assert any("matched to PCS" in f["fix"] for f in check["fixes"])
    assert tenant.get("/items").json()["total"] == 0  # dry run saved nothing

    done = tenant.post("/items/import", {"rows": rows}).json()
    assert done["items_created"] == 2
    assert tenant.get("/items").json()["total"] == 2
