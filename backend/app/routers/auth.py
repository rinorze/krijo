"""Owner sign-in: email + password, then a 6-digit authenticator code (or a one-time recovery code).

The very first sign-in after `create-owner` walks through authenticator setup and shows recovery codes once.
"""

from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import notify
from ..db import get_db, utcnow
from ..deps import (
    ADMIN_COOKIE,
    ADMIN_MAX,
    ADMIN_PENDING,
    clear_cookie,
    current_admin_session,
    pending_admin_session,
    require_csrf_header,
    set_cookie,
)
from ..models import AdminSession, AdminUser
from ..security import (
    audit,
    client_ip,
    hash_password,
    hash_recovery,
    hash_token,
    ip_hash,
    new_recovery_codes,
    new_token,
    new_totp_secret,
    rate_limit,
    recent_hits,
    record_hit,
    totp_uri,
    user_agent,
    verify_password,
    verify_totp,
)

router = APIRouter(prefix="/api/auth", tags=["auth"], dependencies=[Depends(require_csrf_header)])

MAX_FAILS = 5
LOCK = timedelta(minutes=15)
# Authenticator codes across every pending session of one account. Each new password sign-in gets a fresh
# session, so a per-session limit alone would let someone who knows the password guess codes forever.
CODE_TRIES_PER_USER = 10
# Wrong passwords for one account from all networks together. Past this, only networks the owner has
# fully signed in from before may try; everyone else waits. The owner gets one email when it trips.
ACCOUNT_FAILS = 30
ACCOUNT_WINDOW = timedelta(hours=1)
CODE_WINDOW = timedelta(minutes=15)

# A real hash so a missing account takes as long to reject as a wrong password.
_DUMMY_HASH = hash_password("not-a-real-password-krijo")


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=200)


def _new_session(db: Session, request: Request, response: Response, user: AdminUser, *, mfa: bool, method: str) -> None:
    token = new_token()
    sess = AdminSession(
        token_hash=hash_token(token),
        user_id=user.id,
        mfa=mfa,
        method=method,
        expires_at=utcnow() + (ADMIN_MAX if mfa else ADMIN_PENDING),
        ip=client_ip(request)[:64],
        user_agent=user_agent(request),
    )
    db.add(sess)
    set_cookie(response, ADMIN_COOKIE, token, ADMIN_MAX if mfa else ADMIN_PENDING)


def _known_network(db: Session, user: AdminUser, ip: str) -> bool:
    """True if the owner has completed a full sign-in (password + code) from this address before."""
    q = select(AdminSession.id).where(AdminSession.user_id == user.id, AdminSession.mfa.is_(True), AdminSession.ip == ip[:64]).limit(1)
    return db.scalar(q) is not None


@router.post("/login")
def login(body: LoginIn, request: Request, response: Response, db: Session = Depends(get_db)):
    source = ip_hash(request)
    rate_limit(db, f"login:{source}", 20, 3600)
    email = str(body.email).lower()
    user = db.scalar(select(AdminUser).where(AdminUser.email == email))
    ip = client_ip(request)
    # Wrong passwords lock out the network they come from, not the account, so a stranger who knows the
    # owner's email can't keep the owner out. Getting in still needs the authenticator code after this.
    lock_s, acct_s = int(LOCK.total_seconds()), int(ACCOUNT_WINDOW.total_seconds())
    hits: list = []
    net_key = acct_key = ""
    if user:
        net_key, acct_key = f"pwfail:{user.id}:{source}", f"pwfail:{user.id}"
        locked = HTTPException(423, f"Too many attempts. Try again in {lock_s // 60} minutes.")
        if recent_hits(db, net_key, lock_s) >= MAX_FAILS:
            audit(db, f"admin:{user.id}", "login.locked", "Sign-in attempt from a locked network", level="warn", ip=ip)
            db.commit()
            raise locked
        if recent_hits(db, acct_key, acct_s) >= ACCOUNT_FAILS and not _known_network(db, user, ip):
            audit(db, f"admin:{user.id}", "login.paused", "Sign-in from a new network refused while the account is under attack", level="warn", ip=ip)
            db.commit()
            raise HTTPException(429, "Sign-in is paused for new networks for a while. Try again later or from a network you used before.")
        # Count the attempt before checking the password, so parallel requests can't slip past the limits.
        hits = [record_hit(db, net_key), record_hit(db, acct_key)]
        db.commit()
        if recent_hits(db, net_key, lock_s) > MAX_FAILS:
            raise locked
    ok = verify_password(user.password_hash if user else _DUMMY_HASH, body.password)
    if not ok or user is None:
        if user:
            if recent_hits(db, net_key, lock_s) >= MAX_FAILS:
                audit(db, f"admin:{user.id}", "login.lock", "Network locked for 15 minutes after 5 failed sign-ins", level="warn", ip=ip)
            else:
                audit(db, f"admin:{user.id}", "login.fail", "Wrong password", level="warn", ip=ip)
            if recent_hits(db, acct_key, acct_s) == ACCOUNT_FAILS:
                audit(db, f"admin:{user.id}", "login.attack", f"{ACCOUNT_FAILS} wrong passwords within an hour from different networks", level="alert", ip=ip)
                notify.owner(
                    db,
                    "security",
                    "Krijo Panel: shumë tentime për hyrje",
                    "Dikush po provon fjalëkalimin tuaj",
                    f"<p>{ACCOUNT_FAILS} fjalëkalime të gabuara brenda një ore, nga rrjete të ndryshme. Hyrja nga rrjete të reja "
                    "është ndalur për pak kohë; ju mund të hyni nga rrjetet ku keni hyrë më parë. Kodi i aplikacionit mbetet i detyrueshëm.</p>",
                    "/admin/security",
                )
        else:
            audit(db, "public", "login.fail", "Unknown email", level="warn", ip=ip)
        db.commit()
        raise HTTPException(401, "Email or password is wrong.")

    for h in hits:  # a right password doesn't count against the limits
        db.delete(h)
    _new_session(db, request, response, user, mfa=False, method="password")
    db.commit()
    if not user.totp_enabled:
        return {"step": "setup"}
    return {"step": "code"}


@router.post("/totp/setup")
def totp_setup(sess: AdminSession = Depends(pending_admin_session), db: Session = Depends(get_db)):
    user = sess.user
    if user.totp_enabled:
        raise HTTPException(400, "Authenticator is already set up.")
    if not user.totp_secret:
        user.totp_secret = new_totp_secret()
        db.commit()
    return {"secret": user.totp_secret, "uri": totp_uri(user.totp_secret, user.email)}


class CodeIn(BaseModel):
    code: str = Field(min_length=6, max_length=20)


@router.post("/verify")
def verify(body: CodeIn, request: Request, response: Response, sess: AdminSession = Depends(pending_admin_session), db: Session = Depends(get_db)):
    rate_limit(db, f"verify:{sess.id}", 6, 600)
    user = sess.user
    ip = client_ip(request)
    code_fails = f"codefail:{user.id}"
    window = int(CODE_WINDOW.total_seconds())
    too_many = HTTPException(429, "Too many wrong codes. Wait 15 minutes, then sign in again.")
    if recent_hits(db, code_fails, window) >= CODE_TRIES_PER_USER:
        audit(db, f"admin:{user.id}", "login.code_locked", "Authenticator step paused after too many wrong codes", level="warn", ip=ip)
        db.commit()
        raise too_many
    # Count the try before checking it, so parallel requests can't slip past; a right code takes it back.
    attempt = record_hit(db, code_fails)
    db.commit()
    if recent_hits(db, code_fails, window) > CODE_TRIES_PER_USER:
        raise too_many
    if not user.totp_secret:
        raise HTTPException(400, "Set up the authenticator first.")
    recovery_codes: list[str] | None = None
    code = body.code.strip()
    counter = verify_totp(user.totp_secret, code, user.totp_last_counter)
    method = "authenticator code"
    if counter is not None:
        user.totp_last_counter = counter
        if not user.totp_enabled:
            user.totp_enabled = True
            codes = new_recovery_codes()
            user.recovery_hashes = [hash_recovery(c) for c in codes]
            user.recovery_stored = False
            recovery_codes = codes
            audit(db, f"admin:{user.id}", "totp.enabled", "Authenticator app set up", ip=ip)
    elif user.totp_enabled and hash_recovery(code) in (user.recovery_hashes or []):
        user.recovery_hashes = [h for h in user.recovery_hashes if h != hash_recovery(code)]
        method = "recovery code"
        audit(db, f"admin:{user.id}", "login.recovery", f"Signed in with a recovery code ({len(user.recovery_hashes)} left)", level="warn", ip=ip)
    else:
        audit(db, f"admin:{user.id}", "login.code_fail", "Wrong authenticator code", level="warn", ip=ip)
        db.commit()
        raise HTTPException(401, "That code is not right. Check the time on your phone and try again.")

    db.delete(attempt)
    # Replace the pending session with a full one (new token, so the pre-2FA cookie is useless).
    sess.revoked_at = utcnow()
    _new_session(db, request, response, user, mfa=True, method=method)
    user.failed_logins = 0
    user.last_login_at = utcnow()
    audit(db, f"admin:{user.id}", "login.ok", f"Signed in with password + {method}", ip=ip)
    db.commit()
    return {"ok": True, "recovery_codes": recovery_codes}


@router.post("/logout")
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get(ADMIN_COOKIE)
    if token:
        sess = db.scalar(select(AdminSession).where(AdminSession.token_hash == hash_token(token)))
        if sess and not sess.revoked_at:
            sess.revoked_at = utcnow()
            audit(db, f"admin:{sess.user_id}", "logout", "Signed out", ip=client_ip(request))
            db.commit()
    clear_cookie(response, ADMIN_COOKIE)
    return {"ok": True}


@router.get("/me")
def me(sess: AdminSession = Depends(current_admin_session)):
    u = sess.user
    return {"id": u.id, "name": u.name, "email": u.email, "recovery_left": len(u.recovery_hashes or []), "recovery_stored": u.recovery_stored}
