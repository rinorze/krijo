"""Passwords, tokens, TOTP, rate limits and request helpers."""

import hashlib
import os
import hmac
import secrets
import time
from datetime import timedelta

import pyotp
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError
from fastapi import HTTPException, Request
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from .config import get_settings
from .db import utcnow
from .models import AuditLog, RateHit

_hasher = PasswordHasher()  # argon2id with the library's current recommended parameters


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    try:
        return _hasher.verify(password_hash, password)
    except (VerificationError, InvalidHashError):
        return False


def new_token() -> str:
    return secrets.token_urlsafe(32)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def hash_code(email: str, code: str) -> str:
    """One-time portal codes are short, so they are bound to the email and a server-side pepper."""
    key = get_settings().ip_salt.encode()
    return hmac.new(key, f"{email.lower()}:{code}".encode(), hashlib.sha256).hexdigest()


def new_numeric_code(digits: int = 6) -> str:
    return "".join(secrets.choice("0123456789") for _ in range(digits))


# ---------------------------------------------------------------- TOTP


def new_totp_secret() -> str:
    return pyotp.random_base32()


def totp_uri(secret: str, email: str) -> str:
    return pyotp.TOTP(secret).provisioning_uri(name=email, issuer_name="Krijo Studio")


def verify_totp(secret: str, code: str, last_counter: int | None) -> int | None:
    """Return the matched time counter, or None. Rejects reuse of a code already accepted."""
    code = "".join(ch for ch in code if ch.isdigit())
    if len(code) != 6:
        return None
    totp = pyotp.TOTP(secret)
    now = int(time.time())
    for offset in (-1, 0, 1):
        counter = now // 30 + offset
        if hmac.compare_digest(totp.at(counter * 30), code):
            if last_counter is not None and counter <= last_counter:
                return None
            return counter
    return None


def new_recovery_codes(n: int = 10) -> list[str]:
    alphabet = "abcdefghjkmnpqrstuvwxyz23456789"
    return ["".join(secrets.choice(alphabet) for _ in range(4)) + "-" + "".join(secrets.choice(alphabet) for _ in range(4)) for _ in range(n)]


def hash_recovery(code: str) -> str:
    return hashlib.sha256(code.strip().lower().encode()).hexdigest()


# ---------------------------------------------------------------- request info


def client_ip(request: Request) -> str:
    """The visitor's address. Only the header the deployment's own proxy writes is believed; every other
    forwarding header could have been typed by the visitor, so it is ignored."""
    direct = request.client.host if request.client else "unknown"
    if os.environ.get("VERCEL") == "1":
        # Vercel's edge writes this header itself for every request.
        v = request.headers.get("x-vercel-forwarded-for", "").strip()
        return v.split(",")[0].strip() if v else direct
    if os.environ.get("TRUST_PROXY_HEADERS") == "1":
        # Another proxy you control: the right-most entry is the one it added, not one the visitor wrote.
        fwd = request.headers.get("x-forwarded-for", "")
        return fwd.split(",")[-1].strip() if fwd.strip() else direct
    return direct


def ip_hash(request: Request) -> str:
    """Rate limits key on a salted hash, so raw visitor IPs are never stored for public forms."""
    return hashlib.sha256((get_settings().ip_salt + client_ip(request)).encode()).hexdigest()[:32]


def user_agent(request: Request) -> str:
    return (request.headers.get("user-agent") or "")[:300]


# ---------------------------------------------------------------- rate limits


def rate_limit(db: Session, key: str, limit: int, window_seconds: int) -> None:
    """Allow `limit` hits per window for a key. Stored in Postgres so it works across serverless instances."""
    # Record the hit first, then count it: requests arriving at the same moment all see each other's rows,
    # so a burst can't slip past the limit. Refused requests still count, which also slows a flood down.
    since = utcnow() - timedelta(seconds=window_seconds)
    db.add(RateHit(key=key))
    # opportunistic cleanup of old rows
    if secrets.randbelow(50) == 0:
        db.execute(delete(RateHit).where(RateHit.at < utcnow() - timedelta(days=1)))
    db.commit()
    count = db.scalar(select(func.count()).select_from(RateHit).where(RateHit.key == key, RateHit.at > since)) or 0
    if count > limit:
        raise HTTPException(429, "Too many requests. Please wait a few minutes and try again.")


def recent_hits(db: Session, key: str, window_seconds: int) -> int:
    """How many times `key` was recorded in the window (for limits that only count failures)."""
    since = utcnow() - timedelta(seconds=window_seconds)
    return db.scalar(select(func.count()).select_from(RateHit).where(RateHit.key == key, RateHit.at > since)) or 0


def take_slot(key: str, limit: int, window_seconds: int) -> bool:
    """Claim one of `limit` uses of `key` in the window; False when they're all taken (SEC-005).

    Uses its own short transaction: the claim is committed before counting, so parallel requests see each
    other and the total can't pass the limit. A refused claim is removed again so it doesn't use a slot."""
    from .db import SessionLocal

    since = utcnow() - timedelta(seconds=window_seconds)
    with SessionLocal() as s:
        hit = RateHit(key=key)
        s.add(hit)
        s.commit()
        count = s.scalar(select(func.count()).select_from(RateHit).where(RateHit.key == key, RateHit.at > since)) or 0
        if count <= limit:
            return True
        s.execute(delete(RateHit).where(RateHit.id == hit.id))
        s.commit()
        return False


def record_hit(db: Session, key: str) -> RateHit:
    hit = RateHit(key=key)
    db.add(hit)
    return hit


# ---------------------------------------------------------------- audit


def audit(db: Session, actor: str, action: str, detail: str = "", *, level: str = "info", ip: str | None = None) -> None:
    db.add(AuditLog(actor=actor, action=action, detail=detail[:2000], level=level, ip=ip))
