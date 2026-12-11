from portal_case import PortalCase


class RoleTests(PortalCase):
    def test_posting_and_applying_require_the_correct_role(self):
        candidate = self.account("candidate")
        recruiter = self.account("recruiter", "recruiter")
        data = dict(
            title="Lead",
            company="City",
            location="Remote",
            description="Design",
            skills="SQL",
        )
        self.assertEqual(self.client.post("/jobs", json=data).status_code, 401)
        self.assertEqual(
            self.client.post("/jobs", headers=candidate, json=data).status_code, 403
        )
        job = self.job(recruiter)
        self.assertEqual(
            self.client.post(f"/jobs/{job}/apply", headers=recruiter).status_code, 403
        )
        self.assertEqual(
            self.client.post("/jobs/999/apply", headers=candidate).status_code, 404
        )
