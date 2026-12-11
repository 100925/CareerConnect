from portal_case import PortalCase


class EndpointTest(PortalCase):
    def test_contract(self):
        owner = self.account("owner", "recruiter")
        self.job(owner, company="Acme", location="Pune")
        self.job(owner, company="Acme", location="Remote")
        self.job(owner, company="Another Co")
        result = self.client.get("/companies/profile", params={"name": " acme "}).json()
        self.assertEqual(result["locations"], ["Pune", "Remote"])
        self.assertEqual(len(result["jobs"]), 2)
        self.assertEqual(
            self.client.get("/companies/profile?name=missing").status_code, 404
        )
