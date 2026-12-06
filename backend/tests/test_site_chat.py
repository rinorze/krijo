"""The site chat bubble: quick answers, AI limits, the owner taking over, polling and asking for a person."""

import time
from concurrent.futures import ThreadPoolExecutor
from datetime import timedelta

import pytest
from sqlalchemy import select, text

from app import ai, emails
from app import site_chat as SC
from app.db import SessionLocal, utcnow
from app.models import ChatConversation, Lead
from app.site_settings import put_setting
from tests.conftest import H

W = {"channel": "widget", "page": "/cmimet"}


@pytest.fixture
def sent(monkeypatch):
    """Every email the app sends, as (to, subject, html)."""
    out = []
    monkeypatch.setattr(emails, "send_email", lambda to, subject, title, body, **kw: out.append((to, subject, body)) or True)
    return out


def _conv(db, token) -> ChatConversation:
    db.expire_all()
    return db.scalar(select(ChatConversation).where(ChatConversation.token == token))


def _strip(messages):
    return [{k: v for k, v in m.items() if k != "at"} for m in messages]


# ---------------------------------------------------------------- settings


def test_site_exposes_chat_questions_without_answers(client):
    chat = client.get("/api/public/site").json()["chat"]
    assert chat["on"] is True
    assert [q["id"] for q in chat["quick"]] == ["cmimi", "koha", "si", "auditim", "chatbot"]
    assert "a" not in chat["quick"][0]


def test_chat_settings_are_cleaned(admin):
    quick = [{"q": " A ", "a": "B"}, {"q": "", "a": "x"}] + [{"q": f"Q{i}", "a": "a"} for i in range(8)]
    r = admin.put("/api/admin/settings/chat", json={"on": 1, "ai_on": 0, "greeting": "x" * 600, "quick": quick}, headers=H)
    assert r.status_code == 200, r.text
    v = r.json()
    assert v["on"] is True and v["ai_on"] is False
    assert len(v["greeting"]) == 300
    assert len(v["quick"]) == 6
    assert v["quick"][0] == {"id": "q1", "q": "A", "a": "B"}
    assert len({q["id"] for q in v["quick"]}) == 6


# ---------------------------------------------------------------- sending


def test_quick_question_answers_without_ai(client, db, monkeypatch):
    monkeypatch.setattr(ai, "reply", lambda *a, **k: pytest.fail("a quick question must not call the AI"))
    r = client.post("/api/public/chat", json={"quick": "cmimi", **W})
    assert r.status_code == 200, r.text
    data = r.json()
    assert _strip(data["messages"])[0] == {"role": "user", "content": "Sa kushton një uebsajt?", "source": "user"}
    assert data["messages"][1]["source"] == "quick" and "€290" in data["messages"][1]["content"]
    assert data["count"] == 2 and data["needs_contact"] is False
    conv = _conv(db, data["conversation"])
    assert (conv.page, conv.channel, conv.owner_unread, conv.ai_replies) == ("/cmimet", "widget", True, 0)


def test_person_chip_asks_for_contact(client):
    data = client.post("/api/public/chat", json={"quick": "person", **W}).json()
    assert data["needs_contact"] is True
    assert data["messages"][1]["content"] == SC.PERSON


def test_person_chip_follows_the_site_language(client):
    data = client.post("/api/public/chat", json={"quick": "person", "lang": "de", **W}).json()
    assert [m["content"] for m in data["messages"]] == [SC.FIXED["de"]["q"], SC.FIXED["de"]["person"]]
    assert client.post("/api/public/chat", json={"quick": "person", "lang": "fr", **W}).status_code == 422


def test_unknown_quick_id_is_422(client):
    assert client.post("/api/public/chat", json={"quick": "nope", **W}).status_code == 422


def test_empty_message_is_422(client):
    assert client.post("/api/public/chat", json={"message": "   ", **W}).status_code == 422


def test_ai_cap_hands_off_after_six(client, db, monkeypatch):
    calls = []
    monkeypatch.setattr(ai, "reply", lambda *a, **k: calls.append(1) or "ok")
    token = None
    for i in range(7):
        data = client.post("/api/public/chat", json={"message": f"pyetje {i}", "conversation": token, **W}).json()
        token = data["conversation"]
    assert data["reply"] == SC.HANDOFF and data["needs_contact"] is True
    assert len(calls) == 6
    assert _conv(db, token).ai_replies == 6


def test_owner_takeover_silences_the_ai(client, db, monkeypatch):
    token = client.post("/api/public/chat", json={"quick": "koha", **W}).json()["conversation"]
    conv = _conv(db, token)
    conv.ai_paused = True
    db.commit()
    monkeypatch.setattr(ai, "reply", lambda *a, **k: pytest.fail("the owner took over"))
    data = client.post("/api/public/chat", json={"message": "A jeni aty?", "conversation": token, **W}).json()
    assert data["reply"] == "" and len(data["messages"]) == 1 and data["messages"][0]["role"] == "user"


def test_ai_off_setting_uses_scripted(client, db, monkeypatch):
    put_setting(db, "chat", {"ai_on": False})
    db.commit()
    seen = {}
    monkeypatch.setattr(ai, "reply", lambda scenario, turns, allow_model=True: seen.update(allow=allow_model) or "skript")
    client.post("/api/public/chat", json={"message": "Tung", **W})
    assert seen["allow"] is False


def test_demo_chat_still_returns_reply(client, db):
    data = client.post("/api/public/chat", json={"message": "Sa kushton nje uebsajt?"}).json()
    assert data["reply"] and data["conversation"]
    assert _conv(db, data["conversation"]).channel == "demo"


# ---------------------------------------------------------------- polling


def test_poll_returns_only_newer_messages(client, db):
    token = client.post("/api/public/chat", json={"quick": "cmimi", **W}).json()["conversation"]
    conv = _conv(db, token)
    conv.messages = list(conv.messages) + [SC.msg("owner", "Përshëndetje, jam këtu.", "owner")]
    db.commit()
    r = client.get(f"/api/public/chat/{token}?after=2")
    assert r.status_code == 200
    data = r.json()
    assert data["count"] == 3 and data["status"] == "open"
    assert [m["role"] for m in data["messages"]] == ["owner"]


def test_poll_unknown_or_demo_token_is_404(client):
    assert client.get("/api/public/chat/doesnotexist").status_code == 404
    demo = client.post("/api/public/chat", json={"message": "Tung"}).json()["conversation"]
    assert client.get(f"/api/public/chat/{demo}").status_code == 404


# ---------------------------------------------------------------- asking for a person


def test_contact_creates_one_lead_and_emails_owner(client, db, sent):
    token = client.post("/api/public/chat", json={"quick": "cmimi", **W}).json()["conversation"]
    r = client.post(f"/api/public/chat/{token}/contact", json={"name": "Arta Krasniqi", "email": "arta@example.com", "note": "Uebsajt për klinikë"})
    assert r.status_code == 200, r.text
    assert r.json()["messages"][0]["content"].startswith("Faleminderit, Arta.")
    r2 = client.post(f"/api/public/chat/{token}/contact", json={"name": "Arta K.", "phone": "+383 44 000 000"})
    assert r2.status_code == 200
    leads = db.scalars(select(Lead)).all()
    assert len(leads) == 1
    conv = _conv(db, token)
    lead = leads[0]
    assert lead.source == "Site chat" and lead.details["chat_id"] == conv.id and "Vizitori:" in lead.message
    assert conv.contact_name == "Arta K." and lead.contact_name == "Arta K."
    assert conv.needs_human and conv.lead_id == lead.id
    assert len(sent) == 1 and "kërkon një person" in sent[0][1]


def test_contact_needs_name_and_email_or_phone(client, db):
    token = client.post("/api/public/chat", json={"quick": "person", **W}).json()["conversation"]
    assert client.post(f"/api/public/chat/{token}/contact", json={"name": "Arta"}).status_code == 422
    assert client.post(f"/api/public/chat/{token}/contact", json={"name": " ", "email": "a@example.com"}).status_code == 422
    assert client.post(f"/api/public/chat/{token}/contact", json={"name": "Arta", "email": "not-an-email"}).status_code == 422
    assert db.scalars(select(Lead)).all() == []


def test_takeover_messages_email_owner_at_most_every_10_min(client, db, sent, monkeypatch):
    monkeypatch.setattr(ai, "reply", lambda *a, **k: "ok")
    token = client.post("/api/public/chat", json={"message": "Tung", **W}).json()["conversation"]
    conv = _conv(db, token)
    conv.ai_paused = True
    db.commit()
    for i in range(3):
        client.post("/api/public/chat", json={"message": f"mesazh {i}", "conversation": token, **W})
    assert len(sent) == 1
    conv = _conv(db, token)
    conv.owner_emailed_at = utcnow() - timedelta(minutes=11)
    db.commit()
    client.post("/api/public/chat", json={"message": "edhe një", "conversation": token, **W})
    assert len(sent) == 2


def test_polling_does_not_count_as_activity(client, db):
    token = client.post("/api/public/chat", json={"quick": "cmimi", **W}).json()["conversation"]
    conv = _conv(db, token)
    before = conv.updated_at
    client.get(f"/api/public/chat/{token}?after=2")
    conv = _conv(db, token)
    assert conv.updated_at == before and conv.last_seen_at is not None


def test_greeting_skips_titles(client):
    from app.util import first_name

    assert first_name("Dr. Blerta Hoxha") == "Blerta"
    assert first_name("znj. Arta") == "Arta"
    assert first_name("Dr.") == "Dr"
    assert first_name("  ") == ""
    token = client.post("/api/public/chat", json={"quick": "person", **W}).json()["conversation"]
    r = client.post(f"/api/public/chat/{token}/contact", json={"name": "Dr. Blerta Hoxha", "email": "b@example.com"})
    assert r.json()["messages"][0]["content"].startswith("Faleminderit, Blerta.")


# ---------------------------------------------------------------- two people writing at once


def _post_while_row_is_locked(db, conv, request):
    """Run `request` while another writer is adding a message to the same chat, then let that writer finish."""
    db.refresh(conv, with_for_update=True)
    conv.messages = list(conv.messages) + [SC.msg("user", "Mesazhi tjetër", "user")]
    db.flush()
    with ThreadPoolExecutor(1) as pool:
        job = pool.submit(request)
        with SessionLocal() as other:
            for _ in range(100):  # until the request is waiting for our row
                if other.scalar(text("select count(*) from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'")):
                    break
                other.rollback()
                time.sleep(0.05)
            else:
                pytest.fail("the request never reached the chat's row")
        db.commit()
        return job.result(timeout=10)


def test_owner_reply_keeps_a_message_saved_at_the_same_moment(admin, db):
    token = admin.post("/api/public/chat", json={"quick": "cmimi", **W}).json()["conversation"]
    conv = _conv(db, token)
    r = _post_while_row_is_locked(db, conv, lambda: admin.post(f"/api/admin/chats/{conv.id}/reply", json={"text": "Po ju shkruaj."}, headers=H))
    assert r.status_code == 200, r.text
    assert [m["content"] for m in _conv(db, token).messages[2:]] == ["Mesazhi tjetër", "Po ju shkruaj."]


def test_visitor_message_keeps_a_message_saved_at_the_same_moment(client, db):
    token = client.post("/api/public/chat", json={"quick": "cmimi", **W}).json()["conversation"]
    r = _post_while_row_is_locked(db, _conv(db, token), lambda: client.post("/api/public/chat", json={"quick": "koha", "conversation": token, **W}))
    assert r.status_code == 200, r.text
    assert [m["source"] for m in _conv(db, token).messages] == ["user", "quick", "user", "user", "quick"]


def test_asking_for_a_person_keeps_a_message_saved_at_the_same_moment(client, db, sent):
    token = client.post("/api/public/chat", json={"quick": "cmimi", **W}).json()["conversation"]
    r = _post_while_row_is_locked(
        db, _conv(db, token), lambda: client.post(f"/api/public/chat/{token}/contact", json={"name": "Arta", "email": "arta@example.com"})
    )
    assert r.status_code == 200, r.text
    assert [m["source"] for m in _conv(db, token).messages] == ["user", "quick", "user", "system"]


def test_owner_reply_during_the_ai_answer_is_kept_and_replaces_it(admin, db, sent, monkeypatch):
    token = admin.post("/api/public/chat", json={"quick": "koha", **W}).json()["conversation"]
    chat_id = _conv(db, token).id

    def slow_ai(*a, **k):
        assert admin.post(f"/api/admin/chats/{chat_id}/reply", json={"text": "Jam këtu."}, headers=H).status_code == 200
        return "Përgjigjja e AI"

    monkeypatch.setattr(ai, "reply", slow_ai)
    data = admin.post("/api/public/chat", json={"message": "A jeni aty?", "conversation": token, **W}).json()
    assert [m["content"] for m in _conv(db, token).messages[2:]] == ["A jeni aty?", "Jam këtu."]
    assert [m["content"] for m in data["messages"]] == ["A jeni aty?", "Jam këtu."]
    assert data["reply"] == "" and data["count"] == 4
    assert sent == []  # the owner has just answered: no "new message" email


def test_sending_returns_owner_replies_the_visitor_has_not_seen(admin, db, sent):
    token = admin.post("/api/public/chat", json={"quick": "koha", **W}).json()["conversation"]
    admin.post(f"/api/admin/chats/{_conv(db, token).id}/reply", json={"text": "Jam këtu."}, headers=H)
    data = admin.post("/api/public/chat", json={"message": "Faleminderit", "conversation": token, "after": 2, **W}).json()
    assert [m["content"] for m in data["messages"]] == ["Jam këtu.", "Faleminderit"]
    contact = admin.post(f"/api/public/chat/{token}/contact", json={"name": "Arta", "email": "arta@example.com", "after": 3}).json()
    assert [m["source"] for m in contact["messages"]] == ["user", "system"]


def test_a_chat_that_no_longer_exists_starts_again_from_the_first_message(client):
    data = client.post("/api/public/chat", json={"quick": "cmimi", "conversation": "gone", "after": 12, **W}).json()
    assert data["conversation"] != "gone"
    assert [m["source"] for m in data["messages"]] == ["user", "quick"]


# ---------------------------------------------------------------- SEC-001: a chat belongs to the browser that started it


def test_a_copied_chat_token_alone_cannot_read_or_continue_the_chat(client, db):
    from fastapi.testclient import TestClient

    from app.main import app

    token = client.post("/api/public/chat", json={"quick": "cmimi", **W}).json()["conversation"]
    assert client.cookies.get("krijo_chat")
    assert client.get(f"/api/public/chat/{token}").status_code == 200

    other = TestClient(app, base_url="http://localhost")  # another browser that only has the token
    assert other.get(f"/api/public/chat/{token}").status_code == 404
    contact = other.post(f"/api/public/chat/{token}/contact", json={"name": "X", "email": "x@example.com"})
    assert contact.status_code == 404
    moved = other.post("/api/public/chat", json={"message": "Tung", "conversation": token, **W}).json()
    assert moved["conversation"] != token  # it gets a chat of its own
    assert [m["content"] for m in _conv(db, token).messages][-1] != "Tung"
    assert _conv(db, token).contact_email == ""


def test_the_ai_demo_chat_needs_no_cookie(client):
    token = client.post("/api/public/chat", json={"quick": "cmimi", "channel": "demo"}).json()["conversation"]
    assert not client.cookies.get("krijo_chat")
    again = client.post("/api/public/chat", json={"quick": "koha", "conversation": token, "channel": "demo"}).json()
    assert again["conversation"] == token


def test_chat_binding_refuses_the_default_secret_on_the_live_site(client, monkeypatch):
    token = client.post("/api/public/chat", json={"quick": "cmimi", **W}).json()["conversation"]
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setattr("app.routers.public.get_settings", lambda: type("S", (), {"ip_salt": "krijo-dev-salt"})())
    assert client.get(f"/api/public/chat/{token}").status_code == 404
