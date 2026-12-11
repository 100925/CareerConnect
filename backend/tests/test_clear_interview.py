from portal_case import PortalCase


class EndpointTest(PortalCase):
    def test_contract(self):
        owner = self.account("owner", "recruiter")
        peer = self.account("peer", "recruiter")
        person = self.account("person")
        job = self.job(owner)
        self.client.post(f"/jobs/{job}/apply", headers=person).raise_for_status()
        (item,) = self.client.get("/applications", headers=owner).json()
        url = f"/applications/{item['id']}"
        self.client.patch(
            url, headers=owner, json={"status": "Interview", "interview": "Monday"}
        ).raise_for_status()
        self.assertEqual(
            self.client.delete(url + "/interview", headers=peer).status_code, 404
        )
        self.assertEqual(
            self.client.delete(url + "/interview", headers=owner).status_code, 204
        )
        (item,) = self.client.get("/applications", headers=person).json()
        self.assertEqual((item["status"], item["interview"]), ("Interview", ""))
