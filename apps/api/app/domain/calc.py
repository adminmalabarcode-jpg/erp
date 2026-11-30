"""Pure business calculations (no database). Money is always Decimal, rounded half-up to paise."""

from dataclasses import dataclass
from decimal import ROUND_HALF_UP, Decimal

PAISE = Decimal("0.01")
QTY = Decimal("0.001")
COST = Decimal("0.0001")


def money(v: Decimal | int | str) -> Decimal:
    return Decimal(v).quantize(PAISE, rounding=ROUND_HALF_UP)


def qty(v: Decimal | int | str) -> Decimal:
    return Decimal(v).quantize(QTY, rounding=ROUND_HALF_UP)


@dataclass(frozen=True)
class LineAmounts:
    taxable: Decimal
    cgst: Decimal
    sgst: Decimal
    igst: Decimal
    discount: Decimal

    @property
    def tax(self) -> Decimal:
        return self.cgst + self.sgst + self.igst

    @property
    def total(self) -> Decimal:
        return self.taxable + self.tax


def line_amounts(quantity: Decimal, rate: Decimal, discount_pct: Decimal, tax_rate_pct: Decimal, *, inclusive: bool, inter_state: bool) -> LineAmounts:
    """GST for one line. Intra-state splits tax equally into CGST + SGST; inter-state uses IGST.

    inclusive=True means `rate` already contains tax (retail/POS MRP); otherwise tax is added on top.
    """
    if quantity <= 0:
        raise ValueError("quantity must be positive")
    if rate < 0 or not (0 <= discount_pct <= 100) or tax_rate_pct < 0:
        raise ValueError("invalid rate, discount or tax")
    gross = quantity * rate
    discount = money(gross * discount_pct / 100)
    after_discount = gross - discount
    r = tax_rate_pct / 100
    if inclusive:
        taxable = money(after_discount / (1 + r))
        tax = money(after_discount) - taxable
    else:
        taxable = money(after_discount)
        tax = money(taxable * r)
    if inter_state:
        return LineAmounts(taxable, Decimal("0.00"), Decimal("0.00"), tax, discount)
    half = money(tax / 2)
    return LineAmounts(taxable, half, tax - half, Decimal("0.00"), discount)


def weighted_average_cost(on_hand: Decimal, avg_cost: Decimal, in_qty: Decimal, in_unit_cost: Decimal) -> Decimal:
    """New average cost after receiving stock (plan §11.4 – weighted average)."""
    if in_qty <= 0:
        raise ValueError("received quantity must be positive")
    base = on_hand if on_hand > 0 else Decimal(0)
    total = base * avg_cost + in_qty * in_unit_cost
    return (total / (base + in_qty)).quantize(COST, rounding=ROUND_HALF_UP)


# ---- EAN-13 barcodes -------------------------------------------------------

def ean13_check_digit(first12: str) -> int:
    if len(first12) != 12 or not first12.isdigit():
        raise ValueError("need 12 digits")
    s = sum(int(d) * (3 if i % 2 else 1) for i, d in enumerate(first12))
    return (10 - s % 10) % 10


def is_valid_ean13(code: str) -> bool:
    return len(code) == 13 and code.isdigit() and ean13_check_digit(code[:12]) == int(code[12])


def generate_ean13(prefix: str, serial: int) -> str:
    body = (prefix + str(serial).zfill(12 - len(prefix)))[:12]
    return body + str(ean13_check_digit(body))


def credit_exposure_exceeded(outstanding: Decimal, new_amount: Decimal, limit: Decimal | None) -> Decimal:
    """Amount by which outstanding + this document would exceed the credit limit (0 if within limit or no limit)."""
    if limit is None:
        return Decimal("0.00")
    over = outstanding + new_amount - limit
    return money(over) if over > 0 else Decimal("0.00")
