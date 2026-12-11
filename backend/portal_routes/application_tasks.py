"""Private follow-ups for the candidate who owns an application."""

from datetime import date
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field, StrictBool, field_validator

from auth import require, user
from database import db

router = APIRouter(prefix="/me/tasks", tags=["application tasks"])


class TaskFields(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    title: str = Field(min_length=1, max_length=120)
    notes: str = Field(default="", max_length=2000)
    priority: Literal["normal", "high"] = "normal"
    due: date

    @field_validator("due", mode="before")
    @classmethod
    def calendar_day(cls, value):
        if (
            not isinstance(value, str)
            or len(value) != 10
            or value[4] != "-"
            or value[7] != "-"
        ):
            raise ValueError("Use a calendar date in YYYY-MM-DD format")
        day = date.fromisoformat(value)
        if day.isoformat() != value or not 1900 <= day.year <= 9999:
            raise ValueError("Invalid calendar date")
        return day

    @field_validator("title", "notes")
    @classmethod
    def printable_text(cls, value):
        if any(ord(char) < 32 and char not in "\n\r\t" for char in value):
            raise ValueError("Remove control characters")
        return value


class NewTask(TaskFields):
    application_id: int = Field(gt=0, strict=True)


class EditTask(TaskFields):
    version: int = Field(gt=0, strict=True)
    completed: StrictBool


class TaskView(TaskFields):
    id: int
    application_id: int
    job_title: str
    company: str
    status: str
    completed: bool
    version: int


def candidate(actor=Depends(user)):
    require(actor, "candidate")
    return actor["id"]


TASKS = """
    SELECT t.*, j.title AS job_title, j.company, a.status
    FROM application_tasks t
    JOIN applications a ON a.id=t.application_id
    JOIN jobs j ON a.job=j.id
    WHERE a.candidate=?
"""


def owned_task(conn, owner, task_id):
    row = conn.execute(TASKS + " AND t.id=?", (owner, task_id)).fetchone()
    if row is None:
        raise HTTPException(404, "Task not found")
    return dict(row)


def check_version(conn, owner, task_id, version):
    # Lock before reading to prevent a second tab overwriting a newer edit.
    conn.execute("BEGIN IMMEDIATE")
    task = owned_task(conn, owner, task_id)
    if task["version"] != version:
        raise HTTPException(409, "This task changed. Reload before editing again.")


@router.get("", response_model=list[TaskView])
def list_tasks(
    owner=Depends(candidate), application_id: int | None = Query(None, gt=0)
):
    sql = TASKS
    params = [owner]
    if application_id is not None:
        sql += " AND t.application_id=?"
        params.append(application_id)
    sql += " ORDER BY t.completed, t.due, t.priority, t.id"
    with db() as conn:
        return [dict(row) for row in conn.execute(sql, params)]


@router.post("", status_code=201, response_model=TaskView)
def add_task(body: NewTask, owner=Depends(candidate)):
    with db() as conn:
        conn.execute("BEGIN IMMEDIATE")
        application = conn.execute(
            "SELECT id FROM applications WHERE candidate=? AND id=?",
            (owner, body.application_id),
        ).fetchone()
        if not application:
            raise HTTPException(404, "Application not found")
        count = conn.execute(
            "SELECT COUNT(*) FROM application_tasks WHERE application_id=?",
            (body.application_id,),
        ).fetchone()[0]
        if count >= 100:
            raise HTTPException(
                409, "Remove an old task first. Each application can hold 100 tasks."
            )
        result = conn.execute(
            """INSERT INTO application_tasks(application_id,title,notes,due,priority)
            VALUES (?,?,?,?,?)""",
            (
                body.application_id,
                body.title,
                body.notes,
                body.due.isoformat(),
                body.priority,
            ),
        )
        return owned_task(conn, owner, result.lastrowid)


@router.put("/{task_id}", response_model=TaskView)
def replace_task(task_id: int, body: EditTask, owner=Depends(candidate)):
    with db() as conn:
        check_version(conn, owner, task_id, body.version)
        conn.execute(
            """UPDATE application_tasks
            SET title=?, notes=?, due=?, priority=?, completed=?, version=version+1
            WHERE id=?""",
            (
                body.title,
                body.notes,
                body.due.isoformat(),
                body.priority,
                body.completed,
                task_id,
            ),
        )
        return owned_task(conn, owner, task_id)


@router.delete("/{task_id}", status_code=204)
def delete_task(task_id: int, version: int = Query(gt=0), owner=Depends(candidate)):
    with db() as conn:
        check_version(conn, owner, task_id, version)
        conn.execute("DELETE FROM application_tasks WHERE id=?", (task_id,))
