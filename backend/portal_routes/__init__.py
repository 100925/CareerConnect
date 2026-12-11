"""API areas registered by the CareerConnect application."""

from importlib import import_module
from pkgutil import iter_modules

from fastapi import APIRouter, HTTPException
from database import db
import sqlite3

router = APIRouter()


@router.get("/health/ready", tags=["service"])
def readiness():
    try:
        with db() as conn:
            conn.execute("SELECT 1 FROM jobs LIMIT 1").fetchone()
    except sqlite3.Error:
        raise HTTPException(503, "Database unavailable")
    return {"status": "ready"}


for module in sorted(iter_modules(__path__), key=lambda item: item.name):
    if not module.name.startswith("_"):
        router.include_router(import_module(f"{__name__}.{module.name}").router)
