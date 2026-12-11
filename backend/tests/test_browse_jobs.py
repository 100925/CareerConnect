from portal_case import PortalCase


class EndpointTest(PortalCase):
    def test_contract(self):
        owner = self.account("owner", "recruiter")
        self.job(owner, title="Zulu", location="City", skills="JavaScript")
        first = self.job(owner, title="Alpha", location="City", skills="Java, SQL")
        self.job(owner, title="Beta", location="Elsewhere", skills="Java")
        response = self.client.get(
            "/browse/jobs",
            params={"company": " ACME ", "location": "city", "skill": "java"},
        )
        self.assertEqual(response.json()["total"], 1)
        self.assertEqual(response.json()["items"][0]["id"], first)
        page = self.client.get(
            "/browse/jobs", params={"sort": "title", "limit": 1, "offset": 1}
        ).json()
        self.assertEqual((page["total"], page["items"][0]["title"]), (3, "Beta"))
        self.assertEqual(self.client.get("/browse/jobs?limit=0").status_code, 422)
