from portal_case import PortalCase


class MatchingTests(PortalCase):
    def test_overlap_and_missing_skills(self):
        owner = self.account("owner", "recruiter")
        person = self.account("person")
        partial = self.job(owner, skills="Python, SQL, SQL")
        full = self.job(owner, skills="python")
        empty = self.job(owner, skills="")
        self.client.put(
            "/me/skills", headers=person, json={"skills": " PYTHON, python , "}
        ).raise_for_status()
        rows = self.client.get("/recommendations", headers=person).json()
        self.assertEqual(
            [(r["id"], r["score"]) for r in rows],
            [(full, 100), (partial, 50), (empty, 0)],
        )
        self.assertEqual(rows[1]["missing"], ["sql"])
