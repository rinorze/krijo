"""The admin chat inbox: listing, reading, replying, and emailing a visitor who has left."""

from datetime import timedelta

import pytest
from sqlalchemy import select

from app import emails
from app.db import utcnow
from app.models import ChatConversation
from tests.conftest import H

W = {"channel": "widget", "page": "/"}


@pytest.fixture
def sent(monkeypatch):
    out = []
    monkeypatch.setattr(emails, "send_email", lambda to, subject, title, body, **kw: out.append((to, subject, body)) or True)
    return out


def _start(client) -> tuple[str, int]:
    token = client.post("/api/public/chat", json={"quick": "cmimi", **W}).json()["conversation"]
    return token, 0


def _conv(db, token) -> ChatConversation:
    db.expire_all()
    return db.scalar(select(ChatConversation).where(ChatConversation.token == token))


def test_admin_chats_need_a_session(client):
    assert client.get("/api/admin/chats", headers=H).status_code == 401


def test_inbox_lists_only_widget_chats(admin):
    admin.post("/api/public/chat", json={"quick": "koha", **W})
    admin.post("/api/public/chat", json={"message": "Tung"})  # the /ai demo
    items = admin.get("/api/admin/chats", headers=H).json()["items"]
    assert len(items) == 1
    assert items[0]["last"]["source"] == "quick" and items[0]["owner_unread"] is True


def test_opening_marks_read_and_counts_drop(admin, db):
    token, _ = _start(admin)
    assert admin.get("/api/admin/counts", headers=H).json()["chats_unread"] == 1
    conv = _conv(db, token)
    detail = admin.get(f"/api/admin/chats/{conv.id}", headers=H).json()
    assert len(detail["messages"]) == 2
    assert admin.get("/api/admin/counts", headers=H).json()["chats_unread"] == 0


def test_reply_pauses_ai_and_shows_in_poll(admin, db, sent):
    token, _ = _start(admin)
    conv = _conv(db, token)
    r = admin.post(f"/api/admin/chats/{conv.id}/reply", json={"text": "Përshëndetje, si mund t'ju ndihmoj?"}, headers=H)
    assert r.status_code == 200, r.text
    assert r.json()["ai_paused"] is True and r.json()["emailed"] is False
    poll = admin.get(f"/api/public/chat/{token}?after=2").json()
    assert [(m["role"], m["source"]) for m in poll["messages"]] == [("owner", "owner")]
    assert sent == []


def test_reply_emails_a_visitor_who_left(admin, db, sent):
    token, _ = _start(admin)
    conv = _conv(db, token)
    conv.contact_email, conv.contact_name = "arta@example.com", "Arta Krasniqi"
    conv.last_seen_at = utcnow() - timedelta(minutes=5)
    db.commit()
    r = admin.post(f"/api/admin/chats/{conv.id}/reply", json={"text": "Ju dërgova ofertën <b>sot</b>."}, headers=H)
    assert r.json()["emailed"] is True
    to, subject, body = sent[-1]
    assert to == "arta@example.com" and subject == "Përgjigje nga Krijo Studio"
    assert "&lt;b&gt;sot&lt;/b&gt;" in body and f"/?chat={token}" in body
    assert _conv(db, token).visitor_emailed_at is not None


def test_reply_without_email_does_not_send(admin, db, sent):
    token, _ = _start(admin)
    conv = _conv(db, token)
    conv.last_seen_at = utcnow() - timedelta(minutes=5)
    db.commit()
    assert admin.post(f"/api/admin/chats/{conv.id}/reply", json={"text": "Tung"}, headers=H).json()["emailed"] is False
    assert sent == []


def test_reply_to_demo_or_missing_chat_is_404(admin, db):
    demo = admin.post("/api/public/chat", json={"message": "Tung"}).json()["conversation"]
    conv = _conv(db, demo)
    assert admin.post(f"/api/admin/chats/{conv.id}/reply", json={"text": "x"}, headers=H).status_code == 404
    assert admin.get("/api/admin/chats/999999", headers=H).status_code == 404


def test_patch_closes_and_reopens(admin, db):
    token, _ = _start(admin)
    conv = _conv(db, token)
    assert admin.patch(f"/api/admin/chats/{conv.id}", json={"status": "closed"}, headers=H).json()["status"] == "closed"
    assert admin.get("/api/admin/chats", headers=H).json()["items"] == []
    assert len(admin.get("/api/admin/chats?status=all", headers=H).json()["items"]) == 1
    r = admin.patch(f"/api/admin/chats/{conv.id}", json={"status": "open", "ai_paused": False}, headers=H).json()
    assert r["status"] == "open" and r["ai_paused"] is False
