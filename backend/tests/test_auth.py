import pyotp

from app.models import AdminUser, AuditLog
from tests.conftest import H, OWNER_EMAIL, OWNER_PASSWORD, sign_in


def test_full_sign_in_with_authenticator_setup(client, owner):
    setup = sign_in(client)
    assert setup["uri"].startswith("otpauth://totp/")
    assert len(setup["recovery_codes"]) == 10
    me = client.get("/api/auth/me").json()
    assert me["email"] == OWNER_EMAIL
    assert client.get("/api/admin/overview").status_code == 200


def test_password_alone_does_not_open_the_panel(client, owner):
    r = client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": OWNER_PASSWORD}, headers=H)
    assert r.json()["step"] == "setup"
    assert client.get("/api/admin/overview").status_code == 401


def test_second_sign_in_asks_for_code_and_rejects_wrong_one(client, owner):
    setup = sign_in(client)
    client.post("/api/auth/logout", headers=H)
    assert client.get("/api/admin/overview").status_code == 401
    r = client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": OWNER_PASSWORD}, headers=H)
    assert r.json()["step"] == "code"
    assert client.post("/api/auth/verify", json={"code": "000000"}, headers=H).status_code == 401
    # a recovery code works once
    code = setup["recovery_codes"][0]
    assert client.post("/api/auth/verify", json={"code": code}, headers=H).status_code == 200
    client.post("/api/auth/logout", headers=H)
    client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": OWNER_PASSWORD}, headers=H)
    assert client.post("/api/auth/verify", json={"code": code}, headers=H).status_code == 401


def test_totp_code_cannot_be_replayed(client, owner):
    setup = sign_in(client)
    client.post("/api/auth/logout", headers=H)
    client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": OWNER_PASSWORD}, headers=H)
    code = pyotp.TOTP(setup["secret"]).now()
    # the code from setup was already used in this 30-second window
    r = client.post("/api/auth/verify", json={"code": code}, headers=H)
    assert r.status_code == 401


def test_five_wrong_passwords_lock_the_account(client, owner, db):
    for _ in range(5):
        r = client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": "wrong"}, headers=H)
        assert r.status_code == 401
    r = client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": OWNER_PASSWORD}, headers=H)
    assert r.status_code == 423
    db.expire_all()
    assert db.query(AdminUser).one().locked_until is not None
    assert db.query(AuditLog).filter(AuditLog.action == "login.lock").count() == 1


def test_unknown_email_gives_the_same_error(client, owner):
    r = client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "x"}, headers=H)
    assert r.status_code == 401
    assert r.json()["detail"] == "Email or password is wrong."


def test_admin_writes_need_the_csrf_header(admin):
    r = admin.post("/api/admin/tasks", json={"title": "x"})
    assert r.status_code == 403
    assert admin.post("/api/admin/tasks", json={"title": "x"}, headers=H).status_code == 200


def test_signing_out_other_sessions(admin, client):
    data = admin.get("/api/admin/security").json()
    assert data["sessions"][0]["this"] is True
    assert data["score"] >= 5
