from portal_case import PortalCase
from database import db, init_db


class FollowUpTests(PortalCase):
    def setUp(self):
        super().setUp()
        self.recruiter = self.account("recruiter", "recruiter")
        self.person = self.account("candidate")
        self.application = self.apply(self.person)
        self.url = "/me/tasks"
        self.fields = {
            "title": "  Call back  ",
            "due": "2028-02-29",
            "notes": "Ask about onboarding",
            "priority": "high",
        }

    def apply(self, headers):
        job = self.job(self.recruiter)
        self.client.post(f"/jobs/{job}/apply", headers=headers).raise_for_status()
        return self.client.get(f"/me/jobs/{job}/application", headers=headers).json()[
            "id"
        ]

    def create(self, **changes):
        response = self.client.post(
            self.url,
            headers=self.person,
            json={"application_id": self.application, **self.fields, **changes},
        )
        self.assertEqual(response.status_code, 201, response.text)
        return response.json()

    def tasks(self, **params):
        response = self.client.get(self.url, headers=self.person, params=params)
        response.raise_for_status()
        return response.json()

    def test_create_and_upgrade_existing_database(self):
        task = self.create()
        self.assertEqual(task["title"], "Call back")
        self.assertEqual(task["company"], "Acme")
        self.assertEqual(task["job_title"], "Developer")
        self.assertEqual(task["version"], 1)
        self.assertFalse(task["completed"])
        init_db()
        self.assertEqual(self.tasks(), [task])

    def test_private_notes_are_not_exposed_to_recruiter(self):
        task = self.create()
        response = self.client.get("/applications", headers=self.recruiter)
        self.assertEqual(response.status_code, 200)
        self.assertNotIn(task["notes"], response.text)
        self.assertNotIn(task["title"], response.text)
        self.assertEqual(self.client.get(self.url).status_code, 401)
        for method, path, body in [
            ("GET", self.url, None),
            ("POST", self.url, {**self.fields, "application_id": self.application}),
            (
                "PUT",
                f"/me/tasks/{task['id']}",
                {**self.fields, "version": 1, "completed": True},
            ),
            ("DELETE", f"/me/tasks/{task['id']}?version=1", None),
        ]:
            with self.subTest(method=method):
                response = self.client.request(
                    method, path, headers=self.recruiter, json=body
                )
                self.assertEqual(response.status_code, 403)
        self.assertEqual(self.tasks(), [task])

    def test_other_candidate_cannot_read_create_change_or_delete(self):
        task = self.create()
        other = self.account("other")
        path = f"/me/tasks/{task['id']}"
        self.assertEqual(self.client.get(self.url, headers=other).json(), [])
        response = self.client.post(
            self.url,
            headers=other,
            json={**self.fields, "application_id": self.application},
        )
        self.assertEqual(response.status_code, 404)
        edit = self.client.put(
            path, headers=other, json={**self.fields, "completed": True, "version": 1}
        )
        self.assertEqual(edit.status_code, 404)
        deletion = self.client.delete(path + "?version=1", headers=other)
        self.assertEqual(deletion.status_code, 404)
        self.assertEqual(self.tasks(), [task])

    def test_edit_reopen_and_delete(self):
        original = self.create()
        path = f"/me/tasks/{original['id']}"
        for version, completed in [(1, True), (2, False)]:
            response = self.client.put(
                path,
                headers=self.person,
                json={
                    **self.fields,
                    "version": version,
                    "completed": completed,
                    "title": "Updated",
                },
            )
            self.assertEqual(response.status_code, 200)
            updated = response.json()
            self.assertEqual(updated["version"], version + 1)
            self.assertEqual(updated["completed"], completed)
            self.assertEqual(updated["title"], "Updated")
            self.assertEqual(self.tasks(), [updated])
        response = self.client.delete(path + "?version=3", headers=self.person)
        self.assertEqual(response.status_code, 204)
        self.assertEqual(self.tasks(), [])
        self.assertEqual(
            self.client.delete(path + "?version=3", headers=self.person).status_code,
            404,
        )

    def test_stale_updates_and_deletes_preserve_latest_notes(self):
        task = self.create()
        path = f"/me/tasks/{task['id']}"
        change = {
            **self.fields,
            "completed": True,
            "version": 1,
            "notes": "Newer notes",
        }
        self.client.put(path, headers=self.person, json=change).raise_for_status()
        stale = self.client.put(
            path, headers=self.person, json={**change, "notes": "Older notes"}
        )
        self.assertEqual(stale.status_code, 409)
        deletion = self.client.delete(path + "?version=1", headers=self.person)
        self.assertEqual(deletion.status_code, 409)
        self.assertEqual(self.tasks()[0]["notes"], "Newer notes")

    def test_invalid_inputs_are_not_saved(self):
        for invalid in [
            {"due": "2027-02-29"},
            {"due": "2026-01-01T00:00:00"},
            {"due": 0},
            {"title": "   "},
            {"title": "x" * 121},
            {"notes": "x" * 2001},
            {"notes": "bad\x00value"},
            {"priority": "urgent"},
            {"application_id": True},
            {"completed": True},
            {"candidate": 100},
        ]:
            with self.subTest(fields=list(invalid)):
                response = self.client.post(
                    self.url,
                    headers=self.person,
                    json={**self.fields, "application_id": self.application, **invalid},
                )
                self.assertEqual(response.status_code, 422, response.text)
        self.assertEqual(self.tasks(), [])

    def test_filter_order_and_withdrawal_cascade(self):
        second = self.apply(self.person)
        normal = self.create(priority="normal")
        urgent = self.create()
        first = self.create(application_id=second, due="2027-01-01")
        self.assertEqual(self.tasks(), [first, urgent, normal])
        self.assertEqual(self.tasks(application_id=second), [first])
        self.client.delete(
            f"/applications/{self.application}", headers=self.person
        ).raise_for_status()
        self.assertEqual(self.tasks(), [first])
        with db() as conn:
            remaining = conn.execute("SELECT id FROM application_tasks").fetchall()
        self.assertEqual([row["id"] for row in remaining], [first["id"]])

    def test_limit_applies_per_application(self):
        with db() as conn:
            conn.executemany(
                "INSERT INTO application_tasks(application_id,title,due,priority) VALUES (?,?,?,?)",
                [
                    (self.application, str(n), "2027-01-01", "normal")
                    for n in range(100)
                ],
            )
        response = self.client.post(
            self.url,
            headers=self.person,
            json={**self.fields, "application_id": self.application},
        )
        self.assertEqual(response.status_code, 409)
        second = self.apply(self.person)
        self.create(application_id=second)
        self.assertEqual(len(self.tasks(application_id=second)), 1)
