"""SaaS platform console endpoints (plan §3.3). Protected by the platform key, separate from tenant logins."""

import hmac

from fastapi import APIRouter, Depends, Header
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.db import get_session
from app.core.errors import Conflict, Forbidden
from app.models import Tenant
from app.services.onboarding import create_tenant

router = APIRouter(prefix="/platform", tags=["platform"])


def platform_admin(x_platform_key: str | None = Header(default=None)) -> None:
    key = get_settings().platform_key
    if not key or not x_platform_key or not hmac.compare_digest(key, x_platform_key):
        raise Forbidden("Platform key required")


class TenantIn(BaseModel):
    slug: str = Field(pattern=r"^[a-z0-9][a-z0-9-]{1,61}$")
    name: str = Field(min_length=2, max_length=200)
    company_name: str = Field(min_length=2, max_length=200)
    gstin: str | None = Field(default=None, pattern=r"^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$")
    owner_email: EmailStr
    owner_name: str = Field(min_length=2, max_length=120)
    owner_password: str = Field(min_length=10, max_length=200)
    plan: str = Field(default="business", pattern="^(starter|business|enterprise)$")


@router.post("/tenants", status_code=201, dependencies=[Depends(platform_admin)])
def register_tenant(body: TenantIn, db: Session = Depends(get_session)) -> dict:
    if db.scalars(select(Tenant.id).where(Tenant.slug == body.slug)).first():
        raise Conflict("SLUG_IN_USE", "That account code is taken", {"slug": "Already used"})
    nt = create_tenant(db, slug=body.slug, name=body.name, company_name=body.company_name, gstin=body.gstin,
                       owner_email=body.owner_email, owner_name=body.owner_name, owner_password=body.owner_password, plan=body.plan)
    return {"tenant_id": str(nt.tenant.id), "slug": nt.tenant.slug, "company_id": str(nt.company.id), "owner_id": str(nt.owner.id)}
