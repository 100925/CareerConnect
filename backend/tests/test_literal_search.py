from portal_case import PortalCase


class LiteralSearchTest(PortalCase):
    def test_metacharacters_in_posting_titles(self):
        owner = self.account("owner", "recruiter")
        marked = self.job(owner, title="QA_100%!")
        self.job(owner, title="QA 100")
        for query in ["_", "%", "!"]:
            rows = self.client.get("/jobs", params={"q": query}).json()
            self.assertEqual([j["id"] for j in rows], [marked])
