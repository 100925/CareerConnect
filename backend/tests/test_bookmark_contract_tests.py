from portal_case import PortalCase


class BookmarkTests(PortalCase):
    def test_toggle_changes_only_one_users_saved_jobs(self):
        owner = self.account("owner", "recruiter")
        first = self.account("first")
        second = self.account("second")
        job = self.job(owner)
        toggle = f"/jobs/{job}/bookmark"
        for account in (first, second):
            self.client.post(toggle, headers=account).raise_for_status()
        self.client.post(toggle, headers=first).raise_for_status()
        self.assertEqual(self.client.get("/bookmarks", headers=first).json(), [])
        self.assertEqual(
            [j["id"] for j in self.client.get("/bookmarks", headers=second).json()],
            [job],
        )
        self.assertEqual(
            self.client.post("/jobs/999/bookmark", headers=first).status_code, 404
        )
