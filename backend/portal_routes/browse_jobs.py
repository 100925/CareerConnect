from typing import Literal
from fastapi import APIRouter, Query

from database import db

router = APIRouter(tags=["jobs"])


@router.get("/browse/jobs")
def browse_jobs(
    company: str = "",
    location: str = "",
    skill: str = "",
    sort: Literal["newest", "title"] = "newest",
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
):
    filters = []
    values = []
    for column, value in [("company", company), ("location", location)]:
        if value.strip():
            filters.append(f"TRIM({column}) = ? COLLATE NOCASE")
            values.append(value.strip())
    if skill.strip():
        filters.append("has_skill(skills, ?)")
        values.append(skill.strip().casefold())
    where = " WHERE " + " AND ".join(filters) if filters else ""
    order = "title COLLATE NOCASE, id DESC" if sort == "title" else "id DESC"
    with db() as conn:
        conn.create_function(
            "has_skill",
            2,
            lambda skills, term: (
                term in {s.strip().casefold() for s in (skills or "").split(",")}
            ),
        )
        conn.execute("BEGIN")
        total = conn.execute("SELECT COUNT(*) FROM jobs" + where, values).fetchone()[0]
        rows = conn.execute(
            "SELECT * FROM jobs" + where + f" ORDER BY {order} LIMIT ? OFFSET ?",
            [*values, limit, offset],
        )
        return {"total": total, "items": [dict(row) for row in rows]}
