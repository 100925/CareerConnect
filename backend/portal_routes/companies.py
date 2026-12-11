from fastapi import APIRouter, HTTPException

from database import db

router = APIRouter(tags=["jobs"])


@router.get("/companies/profile")
def company_profile(name: str):
    with db() as conn:
        rows = conn.execute(
            """SELECT id,title,location,skills,company FROM jobs
               WHERE TRIM(company) = ? COLLATE NOCASE ORDER BY id DESC""",
            (name.strip(),),
        ).fetchall()
    if not rows:
        raise HTTPException(404, "Company not found")
    return {
        "company": rows[0]["company"].strip(),
        "locations": sorted(
            {r["location"].strip() for r in rows if r["location"].strip()}
        ),
        "jobs": [
            {"id": r["id"], "title": r["title"], "skills": r["skills"]} for r in rows
        ],
    }
