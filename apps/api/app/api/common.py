"""Response helpers. Money and quantities go out as strings so no precision is lost in JSON."""

import uuid
from datetime import date, datetime
from decimal import Decimal
from typing import Any


def plain(v: Any) -> Any:
    if isinstance(v, Decimal):
        return str(v)
    if isinstance(v, (uuid.UUID,)):
        return str(v)
    if isinstance(v, (date, datetime)):
        return v.isoformat()
    if isinstance(v, dict):
        return {k: plain(x) for k, x in v.items()}
    if isinstance(v, (list, tuple)):
        return [plain(x) for x in v]
    return v


def row(obj: Any, *fields: str, **extra: Any) -> dict:
    return plain({**{f: getattr(obj, f) for f in fields}, **extra})


def page(total: int, items: list, limit: int, offset: int) -> dict:
    return {"total": total, "limit": limit, "offset": offset, "items": items}
