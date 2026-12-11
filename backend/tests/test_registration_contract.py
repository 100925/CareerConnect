from portal_case import PortalCase


class RegistrationTests(PortalCase):
    def test_email_identity_is_case_insensitive(self):
        data = {"name": "User", "email": "User@example.com", "password": "StrongPass9!"}
        self.assertEqual(self.client.post("/register", json=data).status_code, 201)
        data["email"] = "user@example.com"
        self.assertEqual(self.client.post("/register", json=data).status_code, 409)

    def test_unknown_role_cannot_register(self):
        data = {
            "name": "User",
            "email": "user@example.com",
            "password": "StrongPass9!",
            "role": "owner",
        }
        self.assertEqual(self.client.post("/register", json=data).status_code, 422)
