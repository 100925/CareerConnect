from portal_case import PortalCase


class EndpointTest(PortalCase):
    def test_contract(self):
        owner = self.account("owner", "recruiter")
        person = self.account("person")
        job = self.job(owner, skills="SQL, Python, sql")
        self.client.put(
            "/me/skills", headers=person, json={"skills": "java, sql"}
        ).raise_for_status()
        result = self.client.get(f"/me/jobs/{job}/skill-review", headers=person).json()
        self.assertEqual(
            result,
            {
                "matched": ["sql"],
                "to_review": ["python"],
                "other_profile_skills": ["java"],
            },
        )
