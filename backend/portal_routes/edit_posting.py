from fastapi import APIRouter, Depends, HTTPException

from auth import require, user
from database import db
from schemas import Job

router = APIRouter(tags=["jobs"])


@router.put("/me/jobs/{job_id}")
def edit_job(job_id: int, job: Job, actor=Depends(user)):
    require(actor, "recruiter")
    if not job.title.strip() or not job.company.strip():
        raise HTTPException(422, "Title and company must contain text")
    with db() as conn:
        updated = conn.execute(
            """UPDATE jobs SET title=?, company=?, location=?, description=?, skills=?
               WHERE id=? AND owner=?""",
            (
                job.title.strip(),
                job.company.strip(),
                job.location,
                job.description,
                job.skills,
                job_id,
                actor["id"],
            ),
        )
        if not updated.rowcount:
            raise HTTPException(404, "Job not found")
    return {"id": job_id}
