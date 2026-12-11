"""Add fictional demo jobs to an existing recruiter's account."""

import argparse
from database import db, init_db

POSTINGS = [
    (
        "Junior Data Analyst",
        "Example Analytics",
        "Hyderabad",
        "Build weekly reports from operational data.",
        "SQL, Power BI",
    ),
    (
        "Frontend Intern",
        "Example Studio",
        "Remote",
        "Implement accessible React interfaces with a design team.",
        "JavaScript, React, CSS",
    ),
    (
        "Backend Trainee",
        "Example Software",
        "Bengaluru",
        "Write and test APIs backed by relational data.",
        "Python, SQL, Git",
    ),
]


def seed(email):
    init_db()
    with db() as conn:
        conn.execute("BEGIN IMMEDIATE")
        owner = conn.execute(
            "SELECT id FROM users WHERE email=? AND role='recruiter'",
            (email.strip().lower(),),
        ).fetchone()
        if owner is None:
            raise ValueError("Register the recruiter in CareerConnect first")
        added = 0
        for title, company, location, description, skills in POSTINGS:
            exists = conn.execute(
                "SELECT 1 FROM jobs WHERE owner=? AND title=? AND company=?",
                (owner["id"], title, company),
            ).fetchone()
            if not exists:
                conn.execute(
                    "INSERT INTO jobs(owner,title,company,location,description,skills) VALUES(?,?,?,?,?,?)",
                    (owner["id"], title, company, location, description, skills),
                )
                added += 1
        return added


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("recruiter_email")
    args = parser.parse_args()
    try:
        print(f"Added {seed(args.recruiter_email)} demo jobs")
    except ValueError as error:
        parser.exit(1, str(error) + "\n")
