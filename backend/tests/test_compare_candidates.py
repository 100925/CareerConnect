from portal_case import PortalCase


class EndpointTest(PortalCase):
    def test_contract(self):
        owner = self.account("owner", "recruiter")
        other = self.account("other", "recruiter")
        person = self.account("person")
        job = self.job(owner)
        url = f"/me/jobs/{job}/applicants"
        self.assertEqual(self.client.get(url, headers=owner).json(), [])
        self.client.post(f"/jobs/{job}/apply", headers=person).raise_for_status()
        self.assertEqual(self.client.get(url, headers=other).status_code, 404)
        (row,) = self.client.get(url, headers=owner).json()
        self.assertEqual(row["name"], "person")
        self.assertNotIn("password", row)
