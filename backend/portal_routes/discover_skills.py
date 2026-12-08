from collections import Counter
from fastapi import APIRouter, Query

from database import db

router = APIRouter(tags=["jobs"])


@router.get("/skills/catalog")
def skill_catalog(q: str = "", limit: int = Query(25, ge=1, le=100)):
    counts = Counter()
    term = q.strip().casefold()
    with db() as conn:
        for row in conn.execute("SELECT skills FROM jobs"):
            unique = {s.strip().casefold() for s in (row["skills"] or "").split(",")}
            counts.update(skill for skill in unique if skill and term in skill)
    ordered = sorted(counts.items(), key=lambda item: (-item[1], item[0]))
    return [{"skill": skill, "jobs": count} for skill, count in ordered[:limit]]
