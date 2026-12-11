import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

import database


class PortalCase(unittest.TestCase):
    """Exercise the real HTTP handlers against a fresh database per example."""

    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        base = patch.object(database, "BASE", Path(temporary.name))
        base.start()
        self.addCleanup(base.stop)
        db_path = patch.dict(
            os.environ,
            {"CAREERCONNECT_DB_PATH": str(Path(temporary.name) / "career.db")},
        )
        db_path.start()
        self.addCleanup(db_path.stop)
        from main import app

        database.init_db()
        self.client = TestClient(app)
        self.addCleanup(self.client.close)

    def account(self, name, role="candidate"):
        credentials = {"email": f"{name}@example.com", "password": "TestLogin1!"}
        created = self.client.post(
            "/register", json={"name": name, "role": role, **credentials}
        )
        self.assertEqual(created.status_code, 201, created.text)
        login = self.client.post("/login", json=credentials)
        self.assertEqual(login.status_code, 200, login.text)
        return {"Authorization": "Bearer " + login.json()["token"]}

    def job(self, owner, **fields):
        posting = {
            "title": "Developer",
            "company": "Acme",
            "location": "Remote",
            "skills": "Python, SQL",
            "description": "Build reporting tools.",
            **fields,
        }
        response = self.client.post("/jobs", headers=owner, json=posting)
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()["id"]
