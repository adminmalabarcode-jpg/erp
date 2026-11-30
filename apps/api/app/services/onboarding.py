"""Tenant onboarding (plan §3.3): tenant, owner login, default company, branch, warehouses, periods, chart of accounts, units, roles."""

import uuid
from dataclasses import dataclass
from datetime import date

from sqlalchemy.orm import Session

from app.core.db import set_tenant
from app.core.permissions import DEFAULT_ROLES
from app.core.security import hash_password
from app.models import Account, Branch, Company, FiscalPeriod, Role, Tenant, Unit, User, Warehouse

# code, name, kind, group, system_key, is_control, allow_manual
CHART = [
    ("1100", "Cash in hand", "asset", "Current assets", "CASH", False, True),
    ("1110", "Bank – current account", "asset", "Current assets", "BANK", False, True),
    ("1200", "Accounts receivable", "asset", "Current assets", "AR", True, False),
    ("1300", "Inventory", "asset", "Current assets", "INVENTORY", True, False),
    ("1400", "Input GST", "asset", "Current assets", "INPUT_GST", False, True),
    ("1500", "Furniture & fixtures", "asset", "Fixed assets", None, False, True),
    ("2100", "Accounts payable", "liability", "Current liabilities", "AP", True, False),
    ("2110", "Goods received not invoiced", "liability", "Current liabilities", "GRNI", True, False),
    ("2200", "Output GST payable", "liability", "Duties & taxes", "OUTPUT_GST", False, False),
    ("3100", "Owner’s capital", "equity", "Capital", None, False, True),
    ("3200", "Retained earnings", "equity", "Reserves", None, False, True),
    ("4100", "Sales", "income", "Revenue", "SALES", False, False),
    ("4200", "Other income", "income", "Revenue", None, False, True),
    ("5100", "Cost of goods sold", "expense", "Direct costs", "COGS", False, False),
    ("5200", "Rent", "expense", "Overheads", None, False, True),
    ("5300", "Salaries & wages", "expense", "Overheads", None, False, True),
    ("5400", "Electricity", "expense", "Overheads", None, False, True),
    ("5500", "Stock adjustments", "expense", "Direct costs", "STOCK_ADJ", False, False),
]
UNITS = [("PCS", "Pieces", 0), ("BOX", "Box", 0), ("DZN", "Dozen", 0), ("CTN", "Carton", 0), ("MTR", "Metre", 2), ("SET", "Set", 0)]


@dataclass
class NewTenant:
    tenant: Tenant
    company: Company
    branch: Branch
    warehouses: list[Warehouse]
    owner: User


def fiscal_year_start(on: date) -> date:
    return date(on.year if on.month >= 4 else on.year - 1, 4, 1)


def create_tenant(db: Session, *, slug: str, name: str, company_name: str, gstin: str | None, owner_email: str, owner_name: str, owner_password: str, plan: str = "business", today: date | None = None) -> NewTenant:
    tenant = Tenant(slug=slug.lower(), name=name, plan=plan, status="active")
    db.add(tenant)
    db.flush()
    set_tenant(db, tenant.id)
    t = tenant.id

    company = Company(tenant_id=t, legal_name=company_name, gstin=gstin, state_code=(gstin or "32")[:2])
    db.add(company)
    db.flush()
    branch = Branch(tenant_id=t, company_id=company.id, code="HO", name="Head office")
    db.add(branch)
    db.flush()
    whs = [Warehouse(tenant_id=t, branch_id=branch.id, code="MAIN", name="Main Warehouse"), Warehouse(tenant_id=t, branch_id=branch.id, code="STORE", name="Store")]
    db.add_all(whs)

    # Twelve monthly periods for the current Indian financial year (April–March), all open.
    start = fiscal_year_start(today or date.today())
    for m in range(12):
        y, mo = start.year + (start.month - 1 + m) // 12, (start.month - 1 + m) % 12 + 1
        ny, nmo = (y + 1, 1) if mo == 12 else (y, mo + 1)
        db.add(FiscalPeriod(tenant_id=t, company_id=company.id, starts_on=date(y, mo, 1), ends_on=date.fromordinal(date(ny, nmo, 1).toordinal() - 1)))

    for code, nm, kind, group, key, control, manual in CHART:
        db.add(Account(tenant_id=t, company_id=company.id, code=code, name=nm, kind=kind, group_name=group, system_key=key, is_control=control, allow_manual=manual))
    for code, nm, dec in UNITS:
        db.add(Unit(tenant_id=t, code=code, name=nm, decimals=dec))
    roles = {}
    for code, (nm, perms) in DEFAULT_ROLES.items():
        roles[code] = Role(tenant_id=t, code=code, name=nm, permissions=perms)
        db.add(roles[code])
    db.flush()
    owner = User(tenant_id=t, email=owner_email.lower(), name=owner_name, password_hash=hash_password(owner_password), role_id=roles["owner"].id)
    db.add(owner)
    db.flush()
    return NewTenant(tenant, company, branch, whs, owner)


def add_user(db: Session, tenant_id: uuid.UUID, *, email: str, name: str, password: str, role_code: str) -> User:
    from sqlalchemy import select

    set_tenant(db, tenant_id)
    role = db.scalars(select(Role).where(Role.code == role_code)).one()
    user = User(tenant_id=tenant_id, email=email.lower(), name=name, password_hash=hash_password(password), role_id=role.id)
    db.add(user)
    db.flush()
    return user
