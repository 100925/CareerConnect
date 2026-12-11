from portal_case import PortalCase


class EndpointTest(PortalCase):
    def test_contract(self):
        owner = self.account("owner", "recruiter")
        person = self.account("person")
        peer = self.account("peer")
        older = self.job(owner)
        applied = self.job(owner)
        recent = self.job(owner)
        self.client.post(f"/jobs/{applied}/apply", headers=person).raise_for_status()
        url = "/me/discover/jobs"
        self.assertEqual(
            [j["id"] for j in self.client.get(url, headers=person).json()],
            [recent, older],
        )
        self.assertEqual(len(self.client.get(url, headers=peer).json()), 3)
        self.assertEqual(
            self.client.get(
                url, params={"before": recent, "limit": 1}, headers=person
            ).json()[0]["id"],
            older,
        )
