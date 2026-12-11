from fastapi import APIRouter, Depends, Query

from auth import require, user
from database import db

router = APIRouter(tags=["jobs"])


@router.get("/me/discover/jobs")
def unapplied_jobs(
    limit: int = Query(50, ge=1, le=150),
    before: int | None = Query(None, ge=1),
    actor=Depends(user),
):
    require(actor, "candidate")
    with db() as conn:
        rows = conn.execute(
            """SELECT j.* FROM jobs j WHERE (? IS NULL OR j.id < ?)
               AND NOT EXISTS (SELECT 1 FROM applications a
                               WHERE a.job=j.id AND a.candidate=?)
               ORDER BY j.id DESC LIMIT ?""",
            (before, before, actor["id"], limit),
        )
        return [dict(row) for row in rows]
