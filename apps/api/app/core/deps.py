"""Request context: who is calling, for which tenant and company. Tenant comes from the signed token, never from client input (plan §3.2)."""

import uuid
from dataclasses import dataclass

import jwt
from fastapi import Depends, Header
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.db import get_session, set_tenant
from app.core.errors import AppError, Forbidden
from app.core.permissions import allowed
from app.core.security import decode_token
from app.models import Company, Role, User


class Unauthorized(AppError):
    status = 401

    def __init__(self, message: str = "Please sign in again"):
        super().__init__("UNAUTHORIZED", message)


@dataclass
class Ctx:
    db: Session
    user: User
    tenant_id: uuid.UUID
    company_id: uuid.UUID
    permissions: list[str]

    def require(self, permission: str) -> None:
        if not allowed(self.permissions, permission):
            raise Forbidden(f"Missing permission: {permission}")

    def can(self, permission: str) -> bool:
        return allowed(self.permissions, permission)


def get_ctx(
    db: Session = Depends(get_session),
    authorization: str | None = Header(default=None),
    x_company_id: uuid.UUID | None = Header(default=None),
) -> Ctx:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise Unauthorized("Sign in required")
    try:
        claims = decode_token(authorization[7:])
    except jwt.PyJWTError as e:
        raise Unauthorized() from e
    tenant_id = uuid.UUID(claims["tid"])
    set_tenant(db, tenant_id)
    user = db.get(User, uuid.UUID(claims["sub"]))
    if not user or user.status != "active":
        raise Unauthorized()
    role = db.get(Role, user.role_id)
    if x_company_id:
        company = db.get(Company, x_company_id)
        if not company:
            raise Forbidden("Unknown company")
        company_id = company.id
    else:
        company_id = db.scalars(select(Company.id).order_by(Company.created_at, Company.legal_name).limit(1)).one()
    return Ctx(db=db, user=user, tenant_id=tenant_id, company_id=company_id, permissions=list(role.permissions if role else []))


def need(permission: str):
    """Route dependency: the caller must hold `permission` (checked server-side on every call)."""

    def checker(ctx: Ctx = Depends(get_ctx)) -> Ctx:
        ctx.require(permission)
        return ctx

    return checker
