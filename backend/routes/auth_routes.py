"""Account registration and sign-in routes."""

import re
import sqlite3
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from backend.auth import create_token, current_user_id, hash_password, verify_password
from backend.database import session
from backend.models import LoginRequest, RegisterRequest, TokenResponse, UserResponse

router = APIRouter(prefix="/api/auth", tags=["accounts"])
UserId = Annotated[int, Depends(current_user_id)]


def valid_email(email: str) -> bool:
    return bool(re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email.strip()))


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(body: RegisterRequest):
    email = body.email.strip().lower()
    if not valid_email(email):
        raise HTTPException(status_code=422, detail="Enter a valid email address.")
    try:
        with session() as db:
            cursor = db.execute(
                "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
                (body.name.strip(), email, hash_password(body.password)),
            )
            user_id = cursor.lastrowid
    except sqlite3.IntegrityError as exc:
        raise HTTPException(status_code=409, detail="An account with that email already exists.") from exc
    user = UserResponse(id=user_id, name=body.name.strip(), email=email)
    return TokenResponse(access_token=create_token(user_id), user=user)


@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest):
    with session() as db:
        user = db.execute("SELECT id, name, email, password_hash FROM users WHERE email = ?", (body.email.strip().lower(),)).fetchone()
    if user is None or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Email or password is incorrect.")
    public_user = UserResponse(id=user["id"], name=user["name"], email=user["email"])
    return TokenResponse(access_token=create_token(user["id"]), user=public_user)


@router.get("/me", response_model=UserResponse)
def me(user_id: UserId):
    with session() as db:
        user = db.execute("SELECT id, name, email FROM users WHERE id = ?", (user_id,)).fetchone()
    if user is None:
        raise HTTPException(status_code=401, detail="Account no longer exists. Please sign in again.")
    return UserResponse(**dict(user))

