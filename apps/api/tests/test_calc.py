"""Unit tests for pure calculations – these run without a database."""

from decimal import Decimal as D

import pytest

from app.domain.calc import (
    credit_exposure_exceeded,
    generate_ean13,
    is_valid_ean13,
    line_amounts,
    weighted_average_cost,
)


def test_exclusive_gst_intra_state_splits_cgst_sgst():
    a = line_amounts(D("10"), D("1050"), D("0"), D("5"), inclusive=False, inter_state=False)
    assert a.taxable == D("10500.00")
    assert a.cgst == D("262.50") and a.sgst == D("262.50") and a.igst == 0
    assert a.total == D("11025.00")


def test_inclusive_gst_pos_price_backs_out_tax():
    a = line_amounts(D("2"), D("899"), D("0"), D("5"), inclusive=True, inter_state=False)
    assert a.total == D("1798.00")  # customer pays the MRP
    assert a.taxable == D("1712.38")
    assert a.cgst + a.sgst == D("85.62")


def test_odd_paise_split_still_adds_up():
    a = line_amounts(D("1"), D("100.10"), D("0"), D("5"), inclusive=False, inter_state=False)
    assert a.cgst + a.sgst == D("5.01")  # 5% of 100.10 = 5.005 → 5.01, split 2.51 + 2.50
    assert {a.cgst, a.sgst} == {D("2.51"), D("2.50")}


def test_inter_state_uses_igst_and_discount_applies_first():
    a = line_amounts(D("4"), D("500"), D("10"), D("12"), inclusive=False, inter_state=True)
    assert a.discount == D("200.00")
    assert a.taxable == D("1800.00")
    assert a.igst == D("216.00") and a.cgst == 0


@pytest.mark.parametrize("bad", [(D("0"), D("1"), D("0")), (D("1"), D("-1"), D("0")), (D("1"), D("1"), D("101"))])
def test_invalid_lines_rejected(bad):
    with pytest.raises(ValueError):
        line_amounts(bad[0], bad[1], bad[2], D("5"), inclusive=False, inter_state=False)


def test_weighted_average_cost():
    assert weighted_average_cost(D("100"), D("400"), D("50"), D("430")) == D("410.0000")
    assert weighted_average_cost(D("0"), D("0"), D("24"), D("410")) == D("410.0000")
    assert weighted_average_cost(D("-5"), D("400"), D("10"), D("420")) == D("420.0000")  # negative stock ignored


def test_ean13():
    assert is_valid_ean13("8901234560037")
    assert is_valid_ean13("4006381333931")
    assert not is_valid_ean13("8901234560030")
    assert generate_ean13("890123456", 38) == "8901234560389"
    assert is_valid_ean13(generate_ean13("890123456", 999))


def test_credit_exposure():
    assert credit_exposure_exceeded(D("175400"), D("48200"), D("200000")) == D("23600.00")
    assert credit_exposure_exceeded(D("0"), D("1000"), D("200000")) == 0
    assert credit_exposure_exceeded(D("1"), D("1"), None) == 0
