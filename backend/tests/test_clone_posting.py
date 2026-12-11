from portal_case import PortalCase


class EndpointTest(PortalCase):
    def test_contract(self):
        owner = self.account("owner", "recruiter")
        other = self.account("other", "recruiter")
        job = self.job(owner)
        url = f"/me/jobs/{job}/template"
        self.assertEqual(self.client.get(url, headers=other).status_code, 404)
        template = self.client.get(url, headers=owner).json()
        self.assertEqual(
            set(template), {"title", "company", "description", "location", "skills"}
        )
        new = self.client.post("/jobs", headers=owner, json=template)
        self.assertNotEqual(new.json()["id"], job)
