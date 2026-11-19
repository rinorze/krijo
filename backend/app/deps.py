"""Request dependencies: sessions for the admin panel and the client portal, and the CSRF header check."""

from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException, Request, Response
from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import get_settings
from .db import get_db, utcnow
from .models import AdminSession, AdminUser, ClientUser, PortalSession
from .security import hash_token

ADMIN_COOKIE = "krijo_admin"
PORTAL_COOKIE = "krijo_portal"

ADMIN_IDLE = timedelta(hours=12)
ADMIN_MAX = timedelta(days=7)
ADMIN_PENDING = timedelta(minutes=10)  # between password and authenticator code
PORTAL_MAX = timedelta(days=30)


def _aware(dt: datetime) -> datetime:
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def set_cookie(response: Response, name: str, token: str, max_age: timedelta) -> None:
    response.set_cookie(
        name,
        token,
        max_age=int(max_age.total_seconds()),
        httponly=True,
        secure=get_settings().secure_cookies,
        samesite="lax",
        path="/",
    )


def clear_cookie(response: Response, name: str) -> None:
    response.delete_cookie(name, path="/", secure=get_settings().secure_cookies, samesite="lax", httponly=True)


def require_csrf_header(request: Request) -> None:
    """Browsers will not send a custom header cross-site without CORS approval, which we never give."""
    if request.method in ("GET", "HEAD", "OPTIONS"):
        return
    if request.headers.get("x-krijo") != "1":
        raise HTTPException(403, "Missing request header.")


def _admin_session(request: Request, db: Session, *, need_mfa: bool) -> AdminSession:
    token = request.cookies.get(ADMIN_COOKIE)
    if not token:
        raise HTTPException(401, "Not signed in.")
    sess = db.scalar(select(AdminSession).where(AdminSession.token_hash == hash_token(token)))
    now = utcnow()
    if (
        sess is None
        or sess.revoked_at is not None
        or _aware(sess.expires_at) <= now
        or (sess.mfa and _aware(sess.last_seen_at) < now - ADMIN_IDLE)
    ):
        raise HTTPException(401, "Session expired. Please sign in again.")
    if need_mfa and not sess.mfa:
        raise HTTPException(401, "Authenticator code required.")
    if now - _aware(sess.last_seen_at) > timedelta(minutes=2):
        sess.last_seen_at = now
        db.commit()
    return sess


def pending_admin_session(request: Request, db: Session = Depends(get_db)) -> AdminSession:
    return _admin_session(request, db, need_mfa=False)


def current_admin_session(request: Request, db: Session = Depends(get_db)) -> AdminSession:
    return _admin_session(request, db, need_mfa=True)


def current_admin(sess: AdminSession = Depends(current_admin_session)) -> AdminUser:
    return sess.user


def current_client_user(request: Request, db: Session = Depends(get_db)) -> ClientUser:
    token = request.cookies.get(PORTAL_COOKIE)
    if not token:
        raise HTTPException(401, "Not signed in.")
    sess = db.scalar(select(PortalSession).where(PortalSession.token_hash == hash_token(token)))
    now = utcnow()
    if sess is None or sess.revoked_at is not None or _aware(sess.expires_at) <= now:
        raise HTTPException(401, "Session expired. Please sign in again.")
    user = sess.user
    if not user.client.portal_enabled:
        raise HTTPException(403, "The portal is turned off for this account.")
    if now - _aware(sess.last_seen_at) > timedelta(minutes=2):
        sess.last_seen_at = now
        user.last_seen_at = now
        db.commit()
    return user
