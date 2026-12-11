from portal_case import PortalCase


class EndpointTest(PortalCase):
    def test_contract(self):
        owner = self.account("owner", "recruiter")
        other = self.account("other", "recruiter")
        job = self.job(owner)
        data = dict(
            title="Engineer",
            company="Acme",
            location="Remote",
            skills="SQL",
            description="Revised",
        )
        url = f"/me/jobs/{job}"
        self.assertEqual(
            self.client.put(url, headers=other, json=data).status_code, 404
        )
        self.assertEqual(
            self.client.put(url, headers=owner, json=data).status_code, 200
        )
        self.assertEqual(self.client.get("/jobs").json()[0]["description"], "Revised")
