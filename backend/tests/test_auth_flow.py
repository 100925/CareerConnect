import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

import database


class AuthFlowTest(unittest.TestCase):
    def test_registered_candidate_can_sign_in(self):
        with tempfile.TemporaryDirectory() as directory:
            with patch.object(database, "BASE", Path(directory)):
                from main import app

                database.init_db()
                with TestClient(app) as client:
                    credentials = {"email": "candidate@example.com", "password": "SamplePass1!"}
                    registration = client.post("/register", json={"name": "Candidate", **credentials})
                    self.assertEqual(registration.status_code, 201)
                    login = client.post("/login", json=credentials)
                    self.assertEqual(login.status_code, 200)
                    profile = client.get("/me", headers={"Authorization": "Bearer " + login.json()["token"]})
                    self.assertEqual(profile.status_code, 200)
                    self.assertEqual(profile.json()["email"], credentials["email"])
                    rejected = client.post("/login", json={**credentials, "password": "WrongPassword1!"})
                    self.assertEqual(rejected.status_code, 401)
