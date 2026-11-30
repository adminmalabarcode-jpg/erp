from datetime import UTC, datetime

from fastapi import APIRouter, Depends
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.common import row
from app.core.db import get_session, set_tenant
from app.core.deps import Ctx, Unauthorized, get_ctx
from app.core.security import create_token, verify_password
from app.models import AuditLog, Company, Role, Tenant, User

router = APIRouter(prefix="/auth", tags=["auth"])


class LoginIn(BaseModel):
    tenant: str = Field(min_length=2, max_length=63, description="Company account code, e.g. abc-retail")
    email: EmailStr
    password: str = Field(min_length=1, max_length=200)


@router.post("/login")
def login(body: LoginIn, db: Session = Depends(get_session)) -> dict:
    tenant = db.scalars(select(Tenant).where(Tenant.slug == body.tenant.lower())).one_or_none()
    if tenant is None or tenant.status in ("suspended", "cancelled"):
        raise Unauthorized("Wrong account, email or password")
    set_tenant(db, tenant.id)
    user = db.scalars(select(User).where(func.lower(User.email) == body.email.lower())).one_or_none()
    if user is None or user.status != "active" or not verify_password(body.password, user.password_hash):
        raise Unauthorized("Wrong account, email or password")
    user.last_login_at = datetime.now(UTC)
    db.add(AuditLog(tenant_id=tenant.id, actor_id=user.id, action="login", entity_type="user", entity_id=user.id, summary="Signed in"))
    role = db.get(Role, user.role_id)
    return {
        "access_token": create_token(user.id, tenant.id),
        "token_type": "bearer",
        "user": row(user, "id", "name", "email", role=role.code if role else None, permissions=role.permissions if role else []),
        "tenant": row(tenant, "slug", "name", "status", "plan"),
    }


@router.get("/me")
def me(ctx: Ctx = Depends(get_ctx)) -> dict:
    company = ctx.db.get(Company, ctx.company_id)
    return {"user": row(ctx.user, "id", "name", "email"), "permissions": ctx.permissions, "company": row(company, "id", "legal_name", "gstin")}
