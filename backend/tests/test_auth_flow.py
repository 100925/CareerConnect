from portal_case import PortalCase


class AuthFlowTest(PortalCase):
    def test_registered_candidate_can_sign_in(self):
        credentials = {"email": "candidate@example.com", "password": "SamplePass1!"}
        registration = self.client.post(
            "/register", json={"name": "Candidate", **credentials}
        )
        self.assertEqual(registration.status_code, 201)
        login = self.client.post("/login", json=credentials)
        self.assertEqual(login.status_code, 200)
        profile = self.client.get(
            "/me", headers={"Authorization": "Bearer " + login.json()["token"]}
        )
        self.assertEqual(profile.status_code, 200)
        self.assertEqual(profile.json()["email"], credentials["email"])
        rejected = self.client.post(
            "/login", json={**credentials, "password": "WrongPassword1!"}
        )
        self.assertEqual(rejected.status_code, 401)
