import pytest
from fastapi.testclient import TestClient

from app import notify
from app.main import app
from tests.conftest import H


@pytest.fixture
def codes(monkeypatch):
    sent: dict[str, str] = {}
    monkeypatch.setattr(notify, "portal_code", lambda email, code: sent.__setitem__(email, code) or True)
    monkeypatch.setattr("app.routers.portal.notify.portal_code", lambda email, code: sent.__setitem__(email, code) or True)
    return sent


def _setup_client(admin, name="Vita Dental", email="arta@example.com"):
    c = admin.post("/api/admin/clients", json={"name": name, "country": "KS"}, headers=H).json()
    admin.post(f"/api/admin/clients/{c['id']}/users", json={"email": email, "name": "Arta", "send_email": False}, headers=H)
    p = admin.post("/api/admin/projects", json={"client_id": c["id"], "name": "Uebsajt Biznes"}, headers=H).json()
    return c, p


def _portal_login(codes, email="arta@example.com") -> TestClient:
    pc = TestClient(app, base_url="http://localhost")
    assert pc.post("/api/portal/auth/request", json={"email": email}, headers=H).status_code == 200
    r = pc.post("/api/portal/auth/verify", json={"email": email, "code": codes[email]}, headers=H)
    assert r.status_code == 200, r.text
    return pc


def test_unknown_email_gets_same_answer_and_no_code(client, codes):
    r = client.post("/api/portal/auth/request", json={"email": "nobody@example.com"}, headers=H)
    assert r.status_code == 200 and codes == {}


def test_code_login_and_dashboard(admin, codes):
    c, p = _setup_client(admin)
    admin.post(f"/api/admin/projects/{p['id']}/approvals", json={"title": "Dizajni i ballinës"}, headers=H)
    admin.post(f"/api/admin/clients/{c['id']}/messages", json={"body": "Mirë se vini!"}, headers=H)
    pc = _portal_login(codes)
    me = pc.get("/api/portal/me").json()
    assert me["client"]["name"] == "Vita Dental"
    assert me["projects"][0]["phases"] == ["Brief", "Dizajni", "Ndërtimi", "Lansimi"]
    assert me["approvals"][0]["status"] == "pending"
    assert me["messages"][0]["body"] == "Mirë se vini!"
    # approve
    a = me["approvals"][0]["id"]
    assert pc.post(f"/api/portal/approvals/{a}", json={"decision": "changes"}, headers=H).status_code == 422
    r = pc.post(f"/api/portal/approvals/{a}", json={"decision": "approved"}, headers=H)
    assert r.json()["status"] == "approved"
    assert pc.post(f"/api/portal/approvals/{a}", json={"decision": "approved"}, headers=H).status_code == 409
    # message to studio
    assert pc.post("/api/portal/messages", json={"body": "Faleminderit"}, headers=H).status_code == 200


def test_wrong_code_five_times_burns_it(admin, codes, client):
    _setup_client(admin)
    client.post("/api/portal/auth/request", json={"email": "arta@example.com"}, headers=H)
    for _ in range(5):
        assert client.post("/api/portal/auth/verify", json={"email": "arta@example.com", "code": "000000"}, headers=H).status_code == 401
    right = codes["arta@example.com"]
    assert client.post("/api/portal/auth/verify", json={"email": "arta@example.com", "code": right}, headers=H).status_code == 401


def test_files_are_private_to_their_client(admin, codes):
    _setup_client(admin)
    _setup_client(admin, name="Moda Store", email="blerta@example.com")
    arta = _portal_login(codes, "arta@example.com")
    up = arta.post("/api/portal/files", files={"file": ("Fotot e klinikës.pdf", b"%PDF-1.4 test", "application/pdf")}, headers=H)
    assert up.status_code == 200, up.text
    fid = up.json()["id"]
    got = arta.get(f"/api/portal/files/{fid}")
    assert got.status_code == 200 and got.content == b"%PDF-1.4 test"
    assert "filename*=UTF-8''Fotot%20e%20klinik%C3%ABs.pdf" in got.headers["content-disposition"]
    blerta = _portal_login(codes, "blerta@example.com")
    assert blerta.get(f"/api/portal/files/{fid}").status_code == 404
    bad = arta.post("/api/portal/files", files={"file": ("x.exe", b"MZ", "application/x-msdownload")}, headers=H)
    assert bad.status_code == 415


def test_portal_turned_off_blocks_access(admin, codes):
    c, _ = _setup_client(admin)
    pc = _portal_login(codes)
    admin.patch(f"/api/admin/clients/{c['id']}", json={"portal_enabled": False}, headers=H)
    assert pc.get("/api/portal/me").status_code == 401  # the session is revoked, not just blocked


def test_cron_needs_secret(client):
    assert client.get("/api/cron/reminders").status_code == 401
    r = client.get("/api/cron/reminders", headers={"Authorization": "Bearer test-cron-secret"})
    assert r.status_code == 200 and r.json()["invoice_reminders"] == 0


def test_unnamed_contact_shows_their_contact_name(admin, codes, monkeypatch):
    from app import emails

    sent = []
    monkeypatch.setattr(emails, "send_email", lambda to, subject, title, body, **kw: sent.append(body) or True)
    c = admin.post("/api/admin/clients", json={"name": "Klinika", "country": "KS", "contact_name": "Dr. Blerta Hoxha", "email": "blerta@example.com"}, headers=H).json()
    admin.post(f"/api/admin/clients/{c['id']}/users", json={"email": "blerta@example.com", "send_email": True}, headers=H)
    assert "Përshëndetje Blerta, portali" in sent[-1]
    pc = _portal_login(codes, "blerta@example.com")
    r = pc.post("/api/portal/messages", json={"body": "Tung"}, headers=H)
    assert r.status_code == 200, r.text
    msgs = admin.get(f"/api/admin/portal/{c['id']}").json()["messages"]
    assert msgs[-1]["author_name"] == "Dr. Blerta Hoxha"


def test_portal_names_the_current_phase(admin, codes, db):
    from app.models import ProjectTemplate
    from app.seed_data import TEMPLATES

    db.add(ProjectTemplate(position=0, **TEMPLATES[0]))
    db.commit()
    c = admin.post("/api/admin/clients", json={"name": "Klinika", "country": "KS"}, headers=H).json()
    admin.post(f"/api/admin/clients/{c['id']}/users", json={"email": "faza@example.com", "name": "Ana", "send_email": False}, headers=H)
    tpl = admin.get("/api/admin/templates").json()[0]
    admin.post(f"/api/admin/templates/{tpl['id']}/use", json={"client_id": c["id"], "start_date": "2026-12-01"}, headers=H).json()
    proj = _portal_login(codes, "faza@example.com").get("/api/portal/me").json()["projects"][0]
    assert proj["current_phase"] == proj["phases"][0] == "Brief"
    assert admin.get(f"/api/admin/portal/{c['id']}").json()["projects"][0]["current_phase"] == "Brief"


def test_portal_off_ends_sessions_for_good(admin, codes):
    """SEC-003 / TEST-007: switching the portal off ends the session at once, and switching it back on doesn't revive old cookies."""
    c, _ = _setup_client(admin)
    pc = _portal_login(codes)
    assert pc.get("/api/portal/me").status_code == 200
    admin.patch(f"/api/admin/clients/{c['id']}", json={"portal_enabled": False}, headers=H)
    assert pc.get("/api/portal/me").status_code == 401
    admin.patch(f"/api/admin/clients/{c['id']}", json={"portal_enabled": True}, headers=H)
    assert pc.get("/api/portal/me").status_code == 401


def test_portal_off_burns_unused_codes(admin, codes, client):
    c, _ = _setup_client(admin)
    client.post("/api/portal/auth/request", json={"email": "arta@example.com"}, headers=H)
    code = codes["arta@example.com"]
    admin.patch(f"/api/admin/clients/{c['id']}", json={"portal_enabled": False}, headers=H)
    admin.patch(f"/api/admin/clients/{c['id']}", json={"portal_enabled": True}, headers=H)
    r = client.post("/api/portal/auth/verify", json={"email": "arta@example.com", "code": code}, headers=H)
    assert r.status_code == 401


def test_removed_user_loses_session_and_code(admin, codes, db):
    from sqlalchemy import select

    from app.models import ClientUser, PortalSession

    c, _ = _setup_client(admin)
    pc = _portal_login(codes)
    uid = db.scalar(select(ClientUser.id).where(ClientUser.email == "arta@example.com"))
    assert admin.delete(f"/api/admin/client-users/{uid}", headers=H).status_code == 200
    assert pc.get("/api/portal/me").status_code == 401
    db.expire_all()
    assert db.scalar(select(PortalSession).where(PortalSession.client_user_id == uid)) is None


def test_right_code_works_only_once(admin, codes, client):
    """SEC-002: a used code can't open a second session."""
    _setup_client(admin)
    client.post("/api/portal/auth/request", json={"email": "arta@example.com"}, headers=H)
    code = codes["arta@example.com"]
    first = TestClient(app, base_url="http://localhost")
    assert first.post("/api/portal/auth/verify", json={"email": "arta@example.com", "code": code}, headers=H).status_code == 200
    again = TestClient(app, base_url="http://localhost")
    assert again.post("/api/portal/auth/verify", json={"email": "arta@example.com", "code": code}, headers=H).status_code == 401
