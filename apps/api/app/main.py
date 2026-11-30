"""FastAPI application: REST API under /api/v1 with OpenAPI docs at /api/docs (plan §15)."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.api import auth, master, operations, platform
from app.core import errors
from app.core.config import get_settings
from app.core.db import engine

app = FastAPI(title="Universal ERP API", version="0.2.0", docs_url="/api/docs", openapi_url="/api/openapi.json")
errors.install(app)
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origins,
    allow_methods=["*"],
    allow_headers=["authorization", "content-type", "x-company-id", "x-request-id"],
)

API = "/api/v1"
app.include_router(auth.router, prefix=API)
app.include_router(master.router, prefix=API)
app.include_router(operations.router, prefix=API)
app.include_router(platform.router, prefix=API)


@app.get("/api/health", tags=["system"])
def health() -> dict:
    with engine.connect() as c:
        c.execute(text("select 1"))
    return {"status": "ok"}
