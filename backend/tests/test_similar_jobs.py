from portal_case import PortalCase


class EndpointTest(PortalCase):
    def test_contract(self):
        owner = self.account("owner", "recruiter")
        target = self.job(owner, skills="Python, SQL")
        best = self.job(owner, skills="sql, python, Python")
        self.job(owner, skills="SQL, Java")
        self.job(owner, skills="C")
        rows = self.client.get(f"/jobs/{target}/similar?limit=1").json()
        self.assertEqual(
            [(r["id"], r["shared_skills"]) for r in rows], [(best, ["python", "sql"])]
        )
        self.assertEqual(self.client.get("/jobs/999/similar").status_code, 404)
