from fastapi import APIRouter, Depends, HTTPException

from auth import require, user
from database import db

router = APIRouter(tags=["applications"])


@router.delete("/applications/{application_id}/interview", status_code=204)
def clear_interview(application_id: int, actor=Depends(user)):
    require(actor, "recruiter")
    with db() as conn:
        result = conn.execute(
            """UPDATE applications SET interview=''
               WHERE id=? AND job IN (SELECT id FROM jobs WHERE owner=?)""",
            (application_id, actor["id"]),
        )
        if not result.rowcount:
            raise HTTPException(404, "Application not found")
