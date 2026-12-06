"""Tests run against a separate Postgres database (TEST_DATABASE_URL), rebuilt for every test."""

import os
from pathlib import Path

import pytest


def _load_test_url() -> str:
    url = os.environ.get("TEST_DATABASE_URL")
    env_file = Path(__file__).resolve().parent.parent / ".env.db"
    if not url and env_file.exists():
        for line in env_file.read_text().splitlines():
            if line.startswith("TEST_DATABASE_URL="):
                url = line.split("=", 1)[1].strip()
    if not url:
        pytest.exit("Set TEST_DATABASE_URL to a throwaway Postgres database to run the tests.")
    return url


# Point the app at the test database before it is imported.
os.environ["DATABASE_URL"] = _load_test_url()
os.environ.pop("RESEND_API_KEY", None)
# No real AI calls in tests: the chat must answer from its scripted replies.
for _key in ("ANTHROPIC_API_KEY", "GEMINI_API_KEY", "GROQ_API_KEY", "CEREBRAS_API_KEY", "MISTRAL_API_KEY"):
    os.environ.pop(_key, None)
os.environ.pop("BLOB_READ_WRITE_TOKEN", None)
os.environ["CRON_SECRET"] = "test-cron-secret"
# Most billing tests send invoices; the "switched off" behaviour is tested by turning it off per test.
os.environ["INVOICES_ENABLED"] = "1"
os.environ["UPLOAD_DIR"] = str(Path(__file__).resolve().parent / ".uploads")

import pyotp  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import event  # noqa: E402

from app.db import Base, SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models import AdminUser  # noqa: E402
from app.security import hash_password  # noqa: E402

assert "test" in str(engine.url.database), "Refusing to run tests against a non-test database."


@event.listens_for(engine, "connect")
def _lock_timeout(connection, _record):
    """Two requests waiting for each other fail the test instead of hanging the run."""
    with connection.cursor() as cur:
        cur.execute("SET lock_timeout = '10s'")
    connection.commit()


H = {"X-Krijo": "1"}
OWNER_EMAIL = "owner@example.com"
OWNER_PASSWORD = "correct horse battery staple"


@pytest.fixture(autouse=True)
def fresh_db():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    yield


@pytest.fixture
def db():
    with SessionLocal() as s:
        yield s


@pytest.fixture
def client():
    return TestClient(app, base_url="http://localhost")


@pytest.fixture
def owner(db):
    u = AdminUser(email=OWNER_EMAIL, name="Owner", password_hash=hash_password(OWNER_PASSWORD))
    db.add(u)
    db.commit()
    return u


def sign_in(client: TestClient) -> dict:
    """Full owner sign-in including authenticator setup. Returns the setup info."""
    r = client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": OWNER_PASSWORD}, headers=H)
    assert r.status_code == 200, r.text
    setup = client.post("/api/auth/totp/setup", headers=H).json()
    code = pyotp.TOTP(setup["secret"]).now()
    r = client.post("/api/auth/verify", json={"code": code}, headers=H)
    assert r.status_code == 200, r.text
    setup["recovery_codes"] = r.json()["recovery_codes"]
    setup["code"] = code  # the authenticator code this sign-in used
    return setup


@pytest.fixture
def admin(client, owner):
    sign_in(client)
    return client
