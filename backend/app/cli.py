"""Command-line tools.

    uv run python -m app.cli create-owner --email you@example.com --name "Your Name"
    uv run python -m app.cli seed            # project templates (safe to run again)
    uv run python -m app.cli reset-2fa --email you@example.com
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
    with SessionLocal() as db:
        if db.scalar(select(AdminUser).where(AdminUser.email == email)):
            sys.exit("An account with this email already exists.")
        pw = getpass.getpass("Password (at least 12 characters): ")
        if len(pw) < 12:
            sys.exit("Password is too short.")
        if getpass.getpass("Repeat password: ") != pw:
            sys.exit("Passwords do not match.")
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


def main() -> None:
    ap = argparse.ArgumentParser(prog="app.cli")
    sub = ap.add_subparsers(dest="cmd", required=True)
    co = sub.add_parser("create-owner")
    co.add_argument("--email", required=True)
    co.add_argument("--name", default="Owner")
    r2 = sub.add_parser("reset-2fa")
    r2.add_argument("--email", required=True)
    sub.add_parser("seed")
    a = ap.parse_args()
    if a.cmd == "create-owner":
        create_owner(a.email, a.name)
    elif a.cmd == "reset-2fa":
        reset_2fa(a.email)
    elif a.cmd == "seed":
        seed()


if __name__ == "__main__":
    main()
