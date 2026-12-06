"""Launch hardening: upload checks, portal email guard, AI spend cap, data retention."""

from datetime import timedelta

from app.config import get_settings
from app.db import utcnow
from app.models import ChatConversation, Lead
from tests.conftest import H
from tests.test_portal import _portal_login, _setup_client, codes  # noqa: F401  (fixture)


def test_upload_rejects_renamed_file_and_oversize(admin, codes):  # noqa: F811
    _setup_client(admin)
    pc = _portal_login(codes)
    # an .exe renamed to look like a PDF type but keeping its extension
    r = pc.post("/api/portal/files", files={"file": ("tool.exe", b"MZ", "application/pdf")}, headers=H)
    assert r.status_code == 415
    big = b"0" * (get_settings().max_upload_mb * 1024 * 1024 + 1)
    r = pc.post("/api/portal/files", files={"file": ("big.pdf", big, "application/pdf")}, headers=H)
    assert r.status_code == 413
    ok = pc.post("/api/portal/files", files={"file": ("logo.PNG", b"\x89PNG", "image/png")}, headers=H)
    assert ok.status_code == 200, ok.text


def test_portal_refuses_codes_in_production_without_email(client, monkeypatch):
    s = get_settings()
    monkeypatch.setattr(s, "vercel_env", "production")
    monkeypatch.setattr(s, "resend_api_key", None)
    r = client.post("/api/portal/auth/request", json={"email": "arta@example.com"}, headers=H)
    assert r.status_code == 503


def test_chat_daily_cap_switches_to_scripted_replies(client, monkeypatch):
    from app import ai

    calls = []
    monkeypatch.setattr(get_settings(), "ai_daily_cap", 1)
    real = ai.reply
    monkeypatch.setattr(ai, "reply", lambda sc, hist, allow_model=True: calls.append(allow_model) or real(sc, hist, allow_model=allow_model))
    for _ in range(2):
        assert client.post("/api/public/chat", json={"message": "Sa kushton?"}, headers=H).status_code == 200
    assert calls == [True, False]


def test_cron_deletes_old_chats_and_stale_leads(client, db):
    old = utcnow() - timedelta(days=400)
    db.add(ChatConversation(token="old", messages=[], updated_at=utcnow() - timedelta(days=91)))
    db.add(ChatConversation(token="new", messages=[]))
    db.add(Lead(contact_name="Old", email="old@example.com", updated_at=old, created_at=old))
    db.add(Lead(contact_name="Fresh", email="fresh@example.com"))
    db.commit()
    r = client.get("/api/cron/reminders", headers={"Authorization": "Bearer test-cron-secret"})
    assert r.status_code == 200
    body = r.json()
    assert body["chats_deleted"] == 1 and body["leads_deleted"] == 1
    db.expire_all()
    assert [c.token for c in db.query(ChatConversation).all()] == ["new"]
    assert [lead.contact_name for lead in db.query(Lead).all()] == ["Fresh"]
    # DASH-012: the run leaves one line in the activity log, without names or addresses
    from app.models import AuditLog

    runs = db.query(AuditLog).filter(AuditLog.action == "cron.run").all()
    assert len(runs) == 1 and runs[0].actor == "system"
    assert runs[0].detail == "Daily job: 0 invoice reminders, 1 old chats and 1 old enquiries deleted, 0 contacts who said stop and 0 unanswered outreach contacts deleted"


def test_cron_reminds_overdue_invoices_weekly_then_stops(client, db, monkeypatch):
    from datetime import date

    from app import notify
    from app.models import Client, Invoice

    sent: list[str] = []
    monkeypatch.setattr(notify, "invoice_email", lambda _db, inv, reminder=False: sent.append(inv.number) or True)
    c = Client(name="Vita Dental", slug="vita-dental", country="KS", email="arta@example.com")
    db.add(c)
    db.flush()
    today = date.today()
    for number, status, days_late in [
        ("KRJ-1", "sent", 5),  # overdue: reminded
        ("KRJ-2", "sent", 1),  # inside the 3-day grace: not yet
        ("KRJ-3", "sent", 45),  # long overdue: the owner follows up personally
        ("KRJ-4", "paid", 10),  # paid: never
    ]:
        db.add(Invoice(number=number, client_id=c.id, status=status, issue_date=today, due_date=today - timedelta(days=days_late)))
    db.commit()
    auth = {"Authorization": "Bearer test-cron-secret"}
    assert client.get("/api/cron/reminders", headers=auth).json()["invoice_reminders"] == 1
    assert sent == ["KRJ-1"]
    # the next day's run doesn't repeat it
    assert client.get("/api/cron/reminders", headers=auth).json()["invoice_reminders"] == 0


def test_invoices_switched_off_send_nothing(admin, client, db, monkeypatch):
    """Before ARBK registration invoices stay off: no send, no reminder, no cron email."""
    from datetime import date

    from app import notify
    from app.models import Client, Invoice

    monkeypatch.setattr(get_settings(), "invoices_enabled", False)
    sent: list[str] = []
    monkeypatch.setattr(notify, "invoice_email", lambda _db, inv, reminder=False: sent.append(inv.number) or True)
    c = Client(name="Kafe Test", slug="kafe-test", country="KS", email="kafe@example.com")
    db.add(c)
    db.flush()
    today = date.today()
    inv = Invoice(number="KRJ-9", client_id=c.id, status="sent", issue_date=today, due_date=today - timedelta(days=5))
    draft = Invoice(number="KRJ-10", client_id=c.id, status="draft", issue_date=today, due_date=today)
    db.add_all([inv, draft])
    db.commit()

    assert admin.post(f"/api/admin/invoices/{draft.id}/send", headers=H).status_code == 409
    assert admin.post(f"/api/admin/invoices/{inv.id}/remind", headers=H).status_code == 409
    r = client.get("/api/cron/reminders", headers={"Authorization": "Bearer test-cron-secret"})
    assert r.status_code == 200 and r.json()["invoice_reminders"] == 0
    assert sent == []


def test_ai_cap_holds_under_parallel_requests():
    """SEC-005 / TEST-008: 20 chats at once can't push the model past the daily cap."""
    from concurrent.futures import ThreadPoolExecutor

    from app.security import take_slot

    with ThreadPoolExecutor(max_workers=20) as pool:
        got = list(pool.map(lambda _: take_slot("chat-site-test", 3, 86400), range(20)))
    assert sum(got) <= 3
    assert take_slot("chat-site-test", 3, 86400) is False
