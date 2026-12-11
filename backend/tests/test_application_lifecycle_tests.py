from portal_case import PortalCase


class LifecycleTests(PortalCase):
    def test_submit_shortlist_and_schedule(self):
        owner = self.account("owner", "recruiter")
        person = self.account("person")
        job = self.job(owner)
        url = f"/jobs/{job}/apply"
        self.assertEqual(self.client.post(url, headers=person).status_code, 200)
        self.assertEqual(self.client.post(url, headers=person).status_code, 409)
        (item,) = self.client.get("/applications", headers=owner).json()
        self.assertEqual(item["status"], "Submitted")
        updated = self.client.patch(
            f"/applications/{item['id']}",
            headers=owner,
            json={"status": "Interview", "interview": "Monday 10:00 UTC"},
        )
        self.assertEqual(updated.status_code, 200, updated.text)
        (result,) = self.client.get("/applications", headers=person).json()
        self.assertEqual(
            (result["status"], result["interview"]), ("Interview", "Monday 10:00 UTC")
        )
