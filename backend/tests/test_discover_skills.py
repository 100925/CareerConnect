from portal_case import PortalCase


class EndpointTest(PortalCase):
    def test_contract(self):
        owner = self.account("owner", "recruiter")
        self.job(owner, skills="SQL, sql, Python")
        self.job(owner, skills="SQL, React")
        items = self.client.get("/skills/catalog").json()
        self.assertEqual(items[0], {"skill": "sql", "jobs": 2})
        self.assertEqual(
            self.client.get("/skills/catalog?q=PY").json(),
            [{"skill": "python", "jobs": 1}],
        )
