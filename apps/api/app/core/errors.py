"""Consistent API error format (plan §13.3): code, message, field_errors, request_id. No stack traces to clients."""

import logging
import uuid

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError

log = logging.getLogger("erp")


class AppError(Exception):
    status = 400

    def __init__(self, code: str, message: str, field_errors: dict[str, str] | None = None, status: int | None = None):
        super().__init__(message)
        self.code = code
        self.message = message
        self.field_errors = field_errors or {}
        if status:
            self.status = status


class NotFound(AppError):
    status = 404

    def __init__(self, what: str):
        super().__init__("NOT_FOUND", f"{what} not found")


class Forbidden(AppError):
    status = 403

    def __init__(self, message: str = "You do not have permission for this action"):
        super().__init__("FORBIDDEN", message)


class Conflict(AppError):
    status = 409


class Invalid(AppError):
    status = 422


def _body(code: str, message: str, request: Request, field_errors: dict | None = None) -> dict:
    return {"error": {"code": code, "message": message, "field_errors": field_errors or {}, "request_id": getattr(request.state, "request_id", None)}}


def install(app: FastAPI) -> None:
    @app.middleware("http")
    async def request_id(request: Request, call_next):
        request.state.request_id = request.headers.get("x-request-id") or uuid.uuid4().hex
        response = await call_next(request)
        response.headers["x-request-id"] = request.state.request_id
        return response

    @app.exception_handler(AppError)
    async def app_error(request: Request, exc: AppError):
        return JSONResponse(status_code=exc.status, content=_body(exc.code, exc.message, request, exc.field_errors))

    @app.exception_handler(RequestValidationError)
    async def validation_error(request: Request, exc: RequestValidationError):
        fields = {".".join(str(p) for p in e["loc"][1:]) or "body": e["msg"] for e in exc.errors()}
        return JSONResponse(status_code=422, content=_body("VALIDATION_FAILED", "Some fields need attention", request, fields))

    @app.exception_handler(IntegrityError)
    async def integrity_error(request: Request, exc: IntegrityError):
        log.warning("integrity error: %s", exc.orig)
        return JSONResponse(status_code=409, content=_body("CONFLICT", "This would create a duplicate or break a link to another record", request))
