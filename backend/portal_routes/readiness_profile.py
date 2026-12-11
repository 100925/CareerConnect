from fastapi import APIRouter, Depends, HTTPException

from auth import require, user
from database import db

router = APIRouter(tags=["recommendations"])


def skill_set(value):
    return {
        item.strip().casefold() for item in (value or "").split(",") if item.strip()
    }


@router.get("/me/jobs/{job_id}/skill-review")
def skill_review(job_id: int, actor=Depends(user)):
    require(actor, "candidate")
    with db() as conn:
        row = conn.execute("SELECT skills FROM jobs WHERE id=?", (job_id,)).fetchone()
    if row is None:
        raise HTTPException(404, "Job not found")
    required = skill_set(row["skills"])
    current = skill_set(actor["skills"])
    return {
        "matched": sorted(required & current),
        "to_review": sorted(required - current),
        "other_profile_skills": sorted(current - required),
    }
