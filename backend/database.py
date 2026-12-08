
import os
import sqlite3
from pathlib import Path
from contextlib import contextmanager

BASE = Path(__file__).resolve().parent


@contextmanager
def db():
    conn = sqlite3.connect(os.getenv("CAREERCONNECT_DB_PATH") or BASE / "career.db")
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys=ON")

    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db():
    with db() as conn:
        conn.executescript("""
        CREATE TABLE IF NOT EXISTS users(
            id INTEGER PRIMARY KEY,
            name TEXT,
            email TEXT UNIQUE,
            password TEXT,
            role TEXT,
            skills TEXT DEFAULT ''
        );

        CREATE TABLE IF NOT EXISTS jobs(
            id INTEGER PRIMARY KEY,
            owner INTEGER REFERENCES users(id),
            title TEXT,
            company TEXT,
            location TEXT,
            description TEXT,
            skills TEXT
        );

        CREATE TABLE IF NOT EXISTS applications(
            id INTEGER PRIMARY KEY,
            job INTEGER REFERENCES jobs(id),
            candidate INTEGER REFERENCES users(id),
            status TEXT DEFAULT 'Submitted',
            interview TEXT DEFAULT '',
            UNIQUE(job, candidate)
        );

        CREATE TABLE IF NOT EXISTS bookmarks(
            user INTEGER REFERENCES users(id),
            job INTEGER REFERENCES jobs(id),
            PRIMARY KEY(user, job)
        );
        CREATE INDEX IF NOT EXISTS idx_jobs_owner ON jobs(owner, id);
        CREATE INDEX IF NOT EXISTS idx_applications_candidate ON applications(candidate, id);
        """)
