from fastapi import APIRouter, Depends, HTTPException

from auth import require, user
from database import db
from schemas import Job

router = APIRouter(tags=["jobs"])


@router.get("/me/jobs/{job_id}/template", response_model=Job)
def posting_template(job_id: int, actor=Depends(user)):
    require(actor, "recruiter")
    with db() as conn:
        row = conn.execute(
            """SELECT title, company, location, description, skills
               FROM jobs WHERE id=? AND owner=?""",
            (job_id, actor["id"]),
        ).fetchone()
    if row is None:
        raise HTTPException(404, "Job not found")
    return dict(row)
