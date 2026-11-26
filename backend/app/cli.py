"""Command-line tools.

    uv run python -m app.cli create-owner --email you@example.com --name "Your Name"
    uv run python -m app.cli seed            # project templates (safe to run again)
    uv run python -m app.cli reset-2fa --email you@example.com
    uv run python -m app.cli check           # is this environment ready for production?
"""

import argparse
import getpass
import sys

from sqlalchemy import func, select

from .db import SessionLocal, utcnow
from .models import AdminSession, AdminUser, ProjectTemplate
from .security import audit, hash_password
from .seed_data import TEMPLATES


def create_owner(email: str, name: str) -> None:
    email = email.strip().lower()
    # Ask for the password before opening a session: a hosted database (Neon) closes a transaction that
    # sits idle while someone types, and the insert then fails.
    with SessionLocal() as db:
        if db.scalar(select(AdminUser).where(AdminUser.email == email)):
            sys.exit("An account with this email already exists.")
    pw = getpass.getpass("Password (at least 12 characters): ")
    if len(pw) < 12:
        sys.exit("Password is too short.")
    if getpass.getpass("Repeat password: ") != pw:
        sys.exit("Passwords do not match.")
    with SessionLocal() as db:
        if db.scalar(select(AdminUser).where(AdminUser.email == email)):
            sys.exit("An account with this email already exists.")
        u = AdminUser(email=email, name=name.strip() or "Owner", password_hash=hash_password(pw))
        db.add(u)
        db.flush()
        audit(db, "system", "owner.create", f"Owner account created for {email}")
        db.commit()
    print("Owner created. Sign in at /admin/login: you'll set up the authenticator app on first sign-in.")


def reset_2fa(email: str) -> None:
    with SessionLocal() as db:
        u = db.scalar(select(AdminUser).where(AdminUser.email == email.strip().lower()))
        if not u:
            sys.exit("No such account.")
        u.totp_enabled = False
        u.totp_secret = None
        u.totp_last_counter = None
        u.recovery_hashes = []
        for s in db.scalars(select(AdminSession).where(AdminSession.user_id == u.id, AdminSession.revoked_at.is_(None))):
            s.revoked_at = utcnow()
        audit(db, "system", "totp.reset", f"Authenticator reset from the command line for {u.email}", level="warn")
        db.commit()
    print("Authenticator reset. The next sign-in will set it up again.")


def seed() -> None:
    with SessionLocal() as db:
        if db.scalar(select(func.count()).select_from(ProjectTemplate)):
            print("Templates already exist, skipping.")
            return
        for i, t in enumerate(TEMPLATES):
            db.add(ProjectTemplate(position=i, **t))
        db.commit()
    print(f"Added {len(TEMPLATES)} project templates.")


def check() -> None:
    """Print what is missing before going live. Run it with the production env vars loaded."""
    from .config import get_settings
    from .site_settings import get_setting

    s = get_settings()
    problems: list[str] = []
    warn: list[str] = []
    if not s.site_url.startswith("https://"):
        problems.append(f"SITE_URL is {s.site_url!r}; set it to https://www.krijo.studio")
    if not s.resend_api_key:
        problems.append("RESEND_API_KEY is empty: lead, invoice and portal emails will not be sent")
    from . import ai

    if not ai.providers(s):
        warn.append("No AI key (GEMINI_API_KEY, GROQ_API_KEY, CEREBRAS_API_KEY, MISTRAL_API_KEY or ANTHROPIC_API_KEY): the /ai chat uses scripted answers, but the page says the real assistant answers")
    if not (s.vapid_public_key and s.vapid_private_key):
        warn.append("VAPID keys are empty: phone notifications are off (run `python -m app.cli vapid`)")
    if not s.cron_secret:
        problems.append("CRON_SECRET is empty: invoice reminders and data clean-up will not run")
    if not s.revalidate_secret:
        problems.append("REVALIDATE_SECRET is empty: published text changes will not reach the site")
    if s.ip_salt == "krijo-dev-salt":
        problems.append("IP_SALT is the development value; set a long random string")
    if not s.blob_read_write_token:
        problems.append("BLOB_READ_WRITE_TOKEN is empty: portal uploads would go to the function's temporary disk and be lost")
    try:
        with SessionLocal() as db:
            if not db.scalar(select(func.count()).select_from(AdminUser)):
                problems.append("No owner account: run `python -m app.cli create-owner`")
            biz = get_setting(db, "business")
            for k, label in (("nrb", "business number (NRB)"), ("whatsapp", "WhatsApp number"), ("bank", "bank / IBAN")):
                v = str(biz.get(k) or "")
                if not v or "[" in v:
                    warn.append(f"Settings > Business: {label} is not filled in (hidden on the site until it is)")
    except Exception as exc:  # noqa: BLE001
        problems.append(f"Database not reachable or not migrated (run `alembic upgrade head`): {exc.__class__.__name__}")
    for line in problems:
        print("MISSING  " + line)
    for line in warn:
        print("CHECK    " + line)
    if not problems:
        print("OK       Required settings are in place." + (" Review the CHECK lines." if warn else ""))
    sys.exit(1 if problems else 0)


def vapid() -> None:
    """Print a new VAPID key pair for Web Push. Put both values in the environment, then reload the dashboard."""
    import base64

    from cryptography.hazmat.primitives import serialization
    from cryptography.hazmat.primitives.asymmetric import ec

    key = ec.generate_private_key(ec.SECP256R1())
    raw_priv = key.private_numbers().private_value.to_bytes(32, "big")
    raw_pub = key.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)
    b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=").decode()  # noqa: E731
    print(f"VAPID_PUBLIC_KEY={b64(raw_pub)}")
    print(f"VAPID_PRIVATE_KEY={b64(raw_priv)}")


def main() -> None:
    ap = argparse.ArgumentParser(prog="app.cli")
    sub = ap.add_subparsers(dest="cmd", required=True)
    co = sub.add_parser("create-owner")
    co.add_argument("--email", required=True)
    co.add_argument("--name", default="Owner")
    r2 = sub.add_parser("reset-2fa")
    r2.add_argument("--email", required=True)
    sub.add_parser("seed")
    sub.add_parser("check")
    sub.add_parser("vapid")
    a = ap.parse_args()
    if a.cmd == "create-owner":
        create_owner(a.email, a.name)
    elif a.cmd == "reset-2fa":
        reset_2fa(a.email)
    elif a.cmd == "seed":
        seed()
    elif a.cmd == "check":
        check()
    elif a.cmd == "vapid":
        vapid()


if __name__ == "__main__":
    main()
