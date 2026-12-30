"""Password hashing and signed local access tokens."""

import base64
import hashlib
import hmac
import json
import os
import secrets
import time

from fastapi import Header, HTTPException, status

SECRET_KEY = os.getenv("CYBERSENTRY_SECRET_KEY", "local-development-key-change-this")
TOKEN_LIFETIME_SECONDS = 60 * 60 * 8


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=2**14, r=8, p=1)
    return f"{salt.hex()}:{digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        salt_hex, digest_hex = stored.split(":", 1)
        actual = hashlib.scrypt(password.encode("utf-8"), salt=bytes.fromhex(salt_hex), n=2**14, r=8, p=1)
        return hmac.compare_digest(actual.hex(), digest_hex)
    except (ValueError, TypeError):
        return False


def _encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def create_token(user_id: int) -> str:
    payload = _encode(json.dumps({"sub": user_id, "exp": int(time.time()) + TOKEN_LIFETIME_SECONDS}).encode())
    signature = _encode(hmac.new(SECRET_KEY.encode(), payload.encode(), hashlib.sha256).digest())
    return f"{payload}.{signature}"


def read_token(token: str) -> int:
    try:
        payload, signature = token.split(".", 1)
        expected = _encode(hmac.new(SECRET_KEY.encode(), payload.encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(signature, expected):
            raise ValueError("Bad signature")
        decoded = base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4))
        body = json.loads(decoded)
        if int(body["exp"]) < int(time.time()):
            raise ValueError("Expired token")
        return int(body["sub"])
    except (ValueError, KeyError, TypeError, json.JSONDecodeError) as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired sign-in. Please sign in again.") from exc


def current_user_id(authorization: str | None = Header(default=None)) -> int:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Sign in is required.")
    return read_token(authorization.split(" ", 1)[1].strip())

