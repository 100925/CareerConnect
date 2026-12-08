
import os
import secrets
import jwt

from pwdlib import PasswordHash
from fastapi import HTTPException, Header
from database import BASE, db

def signing_key():
    configured = os.getenv("JWT_SECRET")
    if configured:
        return configured
    secretfile = BASE / ".secret"
    if not secretfile.exists():
        secretfile.write_text(secrets.token_hex(32))
    return secretfile.read_text()


SECRET = signing_key()

passwords = PasswordHash.recommended()


def user(authorization: str = Header(default="")):
    try:
        token = authorization.removeprefix("Bearer ")

        payload = jwt.decode(
            token,
            SECRET,
            algorithms=["HS256"]
        )

        uid = int(payload["sub"])

    except Exception:
        raise HTTPException(401, "Please log in")

    with db() as conn:
        row = conn.execute(
            """SELECT id, name, email, role, skills
               FROM users WHERE id=?""",
            (uid,)
        ).fetchone()

    if not row:
        raise HTTPException(401, "Unknown user")

    return dict(row)


def require(u, role):
    if u["role"] != role:
        raise HTTPException(403, "Not permitted")
