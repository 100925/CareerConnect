from datetime import datetime, timedelta, timezone

import jwt

from auth import SECRET
from portal_case import PortalCase


class SessionExpiryTest(PortalCase):
    def test_expired_token_requires_a_new_login(self):
        account = self.account("candidate")
        profile = self.client.get("/me", headers=account).json()
        expired = jwt.encode(
            {
                "sub": str(profile["id"]),
                "exp": datetime.now(timezone.utc) - timedelta(minutes=1),
            },
            SECRET,
            algorithm="HS256",
        )
        response = self.client.get(
            "/me", headers={"Authorization": "Bearer " + expired}
        )
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["detail"], "Please log in")
        self.assertEqual(self.client.get("/me", headers=account).status_code, 200)

    def test_deleted_account_cannot_reuse_a_valid_session(self):
        from database import db

        account = self.account("candidate")
        profile = self.client.get("/me", headers=account).json()
        with db() as conn:
            conn.execute("DELETE FROM users WHERE id=?", (profile["id"],))
        response = self.client.get("/applications", headers=account)
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["detail"], "Unknown user")
