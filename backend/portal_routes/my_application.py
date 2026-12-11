from fastapi import APIRouter, Depends, HTTPException

from auth import require, user
from database import db

router = APIRouter(tags=["applications"])


@router.get("/me/jobs/{job_id}/application")
def application_for_job(job_id: int, actor=Depends(user)):
    require(actor, "candidate")
    with db() as conn:
        row = conn.execute(
            """SELECT id, job, status, interview FROM applications
               WHERE job=? AND candidate=?""",
            (job_id, actor["id"]),
        ).fetchone()
    if row is None:
        raise HTTPException(404, "Application not found")
    return dict(row)
