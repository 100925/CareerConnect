from unittest.mock import patch

from portal_case import PortalCase


class OfflineCoachTests(PortalCase):
    def test_local_coaching_does_not_call_the_network(self):
        person = self.account("person")
        with (
            patch.dict("os.environ", {"GEMINI_API_KEY": ""}),
            patch("urllib.request.urlopen") as network,
        ):
            response = self.client.post(
                "/coach", headers=person, json={"skills": "SQL"}
            )
        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(response.json()["mode"], "local")
        self.assertTrue(response.json()["advice"].strip())
        network.assert_not_called()
