from portal_case import PortalCase


class EndpointTest(PortalCase):
    def test_contract(self):
        owner = self.account("owner", "recruiter")
        person = self.account("person")
        other = self.account("other")
        job = self.job(owner)
        self.client.post(f"/jobs/{job}/apply", headers=person).raise_for_status()
        url = f"/me/jobs/{job}/application"
        self.assertEqual(self.client.get(url, headers=other).status_code, 404)
        self.assertEqual(
            self.client.get(url, headers=person).json()["status"], "Submitted"
        )
