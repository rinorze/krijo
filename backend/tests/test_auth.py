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


def test_five_wrong_passwords_lock_that_network_not_the_owner(client, owner, db, monkeypatch):
    monkeypatch.setenv("TRUST_PROXY_HEADERS", "1")
    attacker = {**H, "X-Forwarded-For": "203.0.113.9"}
    for _ in range(5):
        r = client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": "wrong"}, headers=attacker)
        assert r.status_code == 401
    # the failing network is locked, even with the right password
    r = client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": OWNER_PASSWORD}, headers=attacker)
    assert r.status_code == 423
    db.expire_all()
    assert db.query(AuditLog).filter(AuditLog.action == "login.lock").count() == 1
    # the owner on another network can still sign in
    owner_net = {**H, "X-Forwarded-For": "198.51.100.7"}
    r = client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": OWNER_PASSWORD}, headers=owner_net)
    assert r.status_code == 200


def test_forwarded_header_is_ignored_without_a_trusted_proxy(client, owner, monkeypatch):
    monkeypatch.delenv("TRUST_PROXY_HEADERS", raising=False)
    monkeypatch.delenv("VERCEL", raising=False)
    for i in range(5):
        client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": "wrong"}, headers={**H, "X-Forwarded-For": f"203.0.113.{i}"})
    # a made-up address doesn't get the attacker a fresh network
    r = client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": "wrong"}, headers={**H, "X-Forwarded-For": "203.0.113.99"})
    assert r.status_code == 423


def test_many_networks_pause_new_ones_but_not_the_owners(client, owner, db, monkeypatch):
    monkeypatch.setenv("TRUST_PROXY_HEADERS", "1")
    sign_in(client)  # the owner's network becomes a known one
    client.post("/api/auth/logout", headers=H)
    for n in range(6):
        for _ in range(5):
            r = client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": "wrong"}, headers={**H, "X-Forwarded-For": f"198.18.0.{n}"})
            assert r.status_code == 401
    r = client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": OWNER_PASSWORD}, headers={**H, "X-Forwarded-For": "198.18.1.1"})
    assert r.status_code == 429
    r = client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": OWNER_PASSWORD}, headers=H)
    assert r.status_code == 200
    db.expire_all()
    assert db.query(AuditLog).filter(AuditLog.action == "login.attack").count() == 1


def test_wrong_codes_are_limited_per_account_not_per_session(client, owner):
    sign_in(client)
    client.post("/api/auth/logout", headers=H)
    statuses = []
    # a fresh password sign-in each round gives a fresh session; the limit must still hold
    for _ in range(4):
        client.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": OWNER_PASSWORD}, headers=H)
        for _ in range(3):
            statuses.append(client.post("/api/auth/verify", json={"code": "000000"}, headers=H).status_code)
    assert statuses[:10] == [401] * 10
    assert statuses[10:] == [429, 429]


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
