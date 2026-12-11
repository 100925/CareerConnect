from portal_case import PortalCase


class JobLabelTest(PortalCase):
    def test_blank_and_padded_job_labels(self):
        owner = self.account("owner", "recruiter")
        payload = dict(
            title="   ",
            company=" Org ",
            location="Remote",
            description="Test",
            skills="SQL",
        )
        self.assertEqual(
            self.client.post("/jobs", headers=owner, json=payload).status_code, 422
        )
        payload["title"] = " Intern "
        self.client.post("/jobs", headers=owner, json=payload).raise_for_status()
        (row,) = self.client.get("/jobs").json()
        self.assertEqual((row["title"], row["company"]), ("Intern", "Org"))
