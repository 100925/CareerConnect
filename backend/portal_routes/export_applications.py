import csv
import io
from fastapi import APIRouter, Depends, Response

from auth import user
from database import db

router = APIRouter(tags=["applications"])


def csv_value(value):
    text = "" if value is None else str(value)
    if text.lstrip().startswith(("=", "+", "-", "@")) or text.startswith(
        ("\t", "\r", "\n")
    ):
        return "'" + text
    return text


@router.get("/me/exports/applications.csv")
def export_applications(actor=Depends(user)):
    scope = "a.candidate" if actor["role"] == "candidate" else "j.owner"
    output = io.StringIO(newline="")
    writer = csv.writer(output)
    writer.writerow(
        ["Application ID", "Job", "Company", "Candidate", "Status", "Interview"]
    )
    with db() as conn:
        rows = conn.execute(
            f"""SELECT a.id,j.title,j.company,u.name,a.status,a.interview FROM applications a
                JOIN jobs j ON j.id=a.job JOIN users u ON u.id=a.candidate
                WHERE {scope}=? ORDER BY a.id DESC""",
            (actor["id"],),
        )
        for row in rows:
            writer.writerow(csv_value(value) for value in row)
    return Response(
        output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="applications.csv"'},
    )
