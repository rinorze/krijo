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
    # the exact code the setup used; taking .now() again failed whenever the run crossed a 30-second boundary
    r = client.post("/api/auth/verify", json={"code": setup["code"]}, headers=H)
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


def test_many_networks_pause_new_devices_but_not_the_owners(client, owner, db, monkeypatch):
    from fastapi.testclient import TestClient

    from app.main import app

    monkeypatch.setenv("TRUST_PROXY_HEADERS", "1")
    sign_in(client)  # this browser gets a device cookie and its network becomes known
    client.post("/api/auth/logout", headers=H)
    attacker = TestClient(app, base_url="http://localhost")
    for n in range(6):
        for _ in range(5):
            r = attacker.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": "wrong"}, headers={**H, "X-Forwarded-For": f"198.18.0.{n}"})
            assert r.status_code == 401
    good = {"email": OWNER_EMAIL, "password": OWNER_PASSWORD}
    travel = {**H, "X-Forwarded-For": "192.0.2.50"}
    # a new browser on a new network waits, even with the right password
    assert attacker.post("/api/auth/login", json=good, headers={**H, "X-Forwarded-For": "198.18.1.1"}).status_code == 429
    # a forged device cookie doesn't help
    forged = TestClient(app, base_url="http://localhost", cookies={"krijo_device": f"{owner.id}.abc.0000"})
    assert forged.post("/api/auth/login", json=good, headers=travel).status_code == 429
    # the owner's own browser gets in from anywhere, and a fresh browser on the owner's usual network too
    assert client.post("/api/auth/login", json=good, headers=travel).status_code == 200
    fresh = TestClient(app, base_url="http://localhost")
    assert fresh.post("/api/auth/login", json=good, headers=H).status_code == 200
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


def test_only_the_trusted_proxys_header_is_believed(monkeypatch):
    from starlette.requests import Request

    from app.security import client_ip

    def req(headers: dict[str, str]) -> Request:
        raw = [(k.lower().encode(), v.encode()) for k, v in headers.items()]
        return Request({"type": "http", "headers": raw, "client": ("10.0.0.5", 1234)})

    forged = {"X-Vercel-Forwarded-For": "1.1.1.1", "X-Real-IP": "2.2.2.2", "X-Forwarded-For": "3.3.3.3, 4.4.4.4"}
    monkeypatch.delenv("VERCEL", raising=False)
    monkeypatch.delenv("TRUST_PROXY_HEADERS", raising=False)
    assert client_ip(req(forged)) == "10.0.0.5"
    # behind a generic proxy only its X-Forwarded-For entry counts, not Vercel's or X-Real-IP
    monkeypatch.setenv("TRUST_PROXY_HEADERS", "1")
    assert client_ip(req(forged)) == "4.4.4.4"
    monkeypatch.delenv("TRUST_PROXY_HEADERS")
    monkeypatch.setenv("VERCEL", "1")
    assert client_ip(req(forged)) == "1.1.1.1"


# ---------------------------------------------------------------- SEC-004: one code, one use; limits behind the sign-in


def _two_pending_sessions():
    from fastapi.testclient import TestClient

    from app.main import app

    out = []
    for _ in range(2):
        c = TestClient(app, base_url="http://localhost")
        assert c.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": OWNER_PASSWORD}, headers=H).status_code == 200
        out.append(c)
    return out


def _parallel_verify(clients, code):
    from concurrent.futures import ThreadPoolExecutor

    with ThreadPoolExecutor(len(clients)) as pool:
        return sorted(pool.map(lambda c: c.post("/api/auth/verify", json={"code": code}, headers=H).status_code, clients))


def test_one_authenticator_code_opens_one_session_even_in_parallel(client, owner, db):
    setup = sign_in(client)
    db.expire_all()
    owner = db.get(AdminUser, owner.id)
    owner.totp_last_counter = None  # forget the setup code, so the current code is fresh again
    db.commit()
    a, b = _two_pending_sessions()
    assert _parallel_verify([a, b], pyotp.TOTP(setup["secret"]).now()) == [200, 401]


def test_one_recovery_code_opens_one_session_even_in_parallel(client, owner):
    setup = sign_in(client)
    a, b = _two_pending_sessions()
    assert _parallel_verify([a, b], setup["recovery_codes"][0]) == [200, 401]


def test_new_recovery_codes_share_the_wrong_code_limit(admin):
    statuses = [admin.post("/api/admin/security/recovery-codes", json={"code": "000000"}, headers=H).status_code for _ in range(11)]
    assert statuses[:10] == [401] * 10 and statuses[10] == 429
    # and the sign-in itself is paused too, for every session of this owner
    admin.post("/api/auth/logout", headers=H)
    admin.post("/api/auth/login", json={"email": OWNER_EMAIL, "password": OWNER_PASSWORD}, headers=H)
    assert admin.post("/api/auth/verify", json={"code": "000000"}, headers=H).status_code == 429


def test_password_change_limits_wrong_current_passwords(admin):
    wrong = {"current": "not-the-password", "new": "a-brand-new-password-123"}
    statuses = [admin.post("/api/admin/security/password", json=wrong, headers=H).status_code for _ in range(6)]
    assert statuses == [401] * 5 + [429]
    right = {"current": OWNER_PASSWORD, "new": "a-brand-new-password-123"}
    assert admin.post("/api/admin/security/password", json=right, headers=H).status_code == 429
