from portal_case import PortalCase


class ProfileTests(PortalCase):
    def test_edit_clear_and_view_profile(self):
        person = self.account("person")
        peer = self.account("peer")
        for skills in ["SQL, React", ""]:
            self.client.put(
                "/me/skills", headers=person, json={"skills": skills}
            ).raise_for_status()
            profile = self.client.get("/me", headers=person).json()
            self.assertEqual(profile["skills"], skills)
            self.assertNotIn("password", profile)
            self.assertEqual(self.client.get("/me", headers=peer).json()["skills"], "")
        self.assertEqual(
            self.client.put(
                "/me/skills", headers=person, json={"skills": "x" * 4001}
            ).status_code,
            422,
        )
