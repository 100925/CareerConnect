from portal_case import PortalCase


class JobSearchTests(PortalCase):
    def test_match_by_title_company_and_location(self):
        recruiter = self.account("recruiter", "recruiter")
        first = self.job(recruiter, title="Analyst", company="Orchid", location="Pune")
        second = self.job(recruiter, title="Writer", company="Acme", location="Chennai")
        for term in ["NALYS", "orchid", "pune"]:
            with self.subTest(term=term):
                results = self.client.get("/jobs", params={"q": term}).json()
                self.assertEqual([j["id"] for j in results], [first])
        self.assertEqual(
            [j["id"] for j in self.client.get("/jobs").json()], [second, first]
        )
        self.assertEqual(self.client.get("/jobs", params={"q": "unlisted"}).json(), [])
