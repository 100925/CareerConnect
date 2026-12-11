from portal_case import PortalCase


class EndpointTest(PortalCase):
    def test_contract(self):
        import csv
        import io

        owner = self.account("owner", "recruiter")
        person = self.account("person")
        peer = self.account("peer")
        job = self.job(owner, title="=1+2", company="Acme, Inc.")
        self.client.post(f"/jobs/{job}/apply", headers=person).raise_for_status()
        url = "/me/exports/applications.csv"
        data = self.client.get(url, headers=owner)
        rows = list(csv.reader(io.StringIO(data.text)))
        self.assertEqual(rows[1][1:3], ["'=1+2", "Acme, Inc."])
        self.assertEqual(
            len(list(csv.reader(io.StringIO(self.client.get(url, headers=peer).text)))),
            1,
        )
