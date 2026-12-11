from portal_case import PortalCase


class VisibilityTests(PortalCase):
    def test_unrelated_accounts_have_no_application_access(self):
        owner = self.account("owner", "recruiter")
        other = self.account("other", "recruiter")
        person = self.account("person")
        peer = self.account("peer")
        job = self.job(owner)
        self.client.post(f"/jobs/{job}/apply", headers=person).raise_for_status()
        (item,) = self.client.get("/applications", headers=owner).json()
        for account in [other, peer]:
            self.assertEqual(
                self.client.get("/applications", headers=account).json(), []
            )
        path = f"/applications/{item['id']}"
        self.assertEqual(
            self.client.patch(
                path, headers=other, json={"status": "Hired"}
            ).status_code,
            404,
        )
        self.assertEqual(
            self.client.patch(
                path, headers=person, json={"status": "Hired"}
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.get("/applications", headers=person).json()[0]["status"],
            "Submitted",
        )
