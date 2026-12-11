from fastapi import APIRouter, Depends, HTTPException

from auth import require, user
from database import db

router = APIRouter(tags=["applications"])


@router.get("/me/jobs/{job_id}/applicants")
def applicants(job_id: int, actor=Depends(user)):
    require(actor, "recruiter")
    with db() as conn:
        job = conn.execute(
            "SELECT id FROM jobs WHERE id=? AND owner=?", (job_id, actor["id"])
        ).fetchone()
        if job is None:
            raise HTTPException(404, "Job not found")
        rows = conn.execute(
            """SELECT a.id AS application_id, a.status, a.interview, u.name, u.skills
               FROM applications a JOIN users u ON u.id=a.candidate
               WHERE a.job=? ORDER BY a.id DESC""",
            (job_id,),
        )
        return [dict(row) for row in rows]
