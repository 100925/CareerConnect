from fastapi import APIRouter, HTTPException, Query

from database import db

router = APIRouter(tags=["jobs"])


def skills(raw):
    return {s.strip().casefold() for s in (raw or "").split(",") if s.strip()}


@router.get("/jobs/{job_id}/similar")
def similar_jobs(job_id: int, limit: int = Query(5, ge=1, le=25)):
    with db() as conn:
        job = conn.execute("SELECT skills FROM jobs WHERE id=?", (job_id,)).fetchone()
        if job is None:
            raise HTTPException(404, "Job not found")
        target = skills(job["skills"])
        matches = []
        for row in conn.execute("SELECT * FROM jobs WHERE id<>?", (job_id,)):
            other = skills(row["skills"])
            shared = target & other
            if shared:
                score = len(shared) / len(target | other)
                matches.append(
                    (score, row["id"], {**dict(row), "shared_skills": sorted(shared)})
                )
    matches.sort(key=lambda item: (item[0], item[1]), reverse=True)
    return [item[2] for item in matches[:limit]]
