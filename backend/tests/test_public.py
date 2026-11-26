from datetime import date, timedelta

import pytest

from app.models import Lead, Subscriber
from tests.conftest import H


def test_contact_lead_is_saved_with_activity(client, db):
    r = client.post(
        "/api/public/leads",
        json={"kind": "contact", "services": ["Uebsajt", "AI chatbot"], "budget": "€500–1.000", "name": "Arta Krasniqi", "business": "Vita Dental", "email": "arta@example.com"},
    )
    assert r.status_code == 200, r.text
    lead = db.get(Lead, r.json()["id"])
    assert lead.business == "Vita Dental"
    assert lead.value_eur == 490 + 390
    assert lead.source == "Website form"
    assert lead.activity[0].text.startswith("Lead created")


def test_step_form_answers_are_kept_on_the_lead(client, db):
    r = client.post(
        "/api/public/leads",
        json={
            "name": "Blerim",
            "phone": "+383 44 123 456",
            "contact_pref": "WhatsApp",
            "services": ["AI chatbot"],
            "answers": {"Lloji i biznesit": "Hotel ose apartamente", "Pengesa kryesore": "Humbas mesazhe", "Bosh": "  "},
        },
    )
    assert r.status_code == 200, r.text
    lead = db.get(Lead, r.json()["id"])
    assert lead.details["answers"] == {"Lloji i biznesit": "Hotel ose apartamente", "Pengesa kryesore": "Humbas mesazhe"}
    assert lead.details["contact_pref"] == "WhatsApp"


def test_lead_needs_a_way_to_reply(client):
    r = client.post("/api/public/leads", json={"name": "Arta"})
    assert r.status_code == 422
    assert "email" in r.json()["detail"]


def test_honeypot_is_accepted_but_not_saved(client, db):
    r = client.post("/api/public/leads", json={"name": "Bot", "email": "bot@example.com", "hp": "http://spam"})
    assert r.status_code == 200
    assert db.query(Lead).count() == 0


def test_public_forms_are_rate_limited(client):
    body = {"name": "A", "email": "a@example.com"}
    codes = [client.post("/api/public/leads", json=body).status_code for _ in range(7)]
    assert codes[:6] == [200] * 6
    assert codes[6] == 429


def test_newsletter_is_idempotent(client, db):
    for _ in range(2):
        assert client.post("/api/public/newsletter", json={"email": "Reader@Example.com"}).status_code == 200
    assert db.query(Subscriber).count() == 1
    assert db.query(Subscriber).one().email == "reader@example.com"


def test_chat_fallback_answers_in_albanian(client):
    r = client.post("/api/public/chat", json={"message": "Sa kushton nje uebsajt?"})
    assert r.status_code == 200
    data = r.json()
    assert "€290" in data["reply"]
    r2 = client.post("/api/public/chat", json={"message": "faleminderit", "conversation": data["conversation"]})
    assert r2.json()["conversation"] == data["conversation"]


def test_site_info_shows_founding_spots(client):
    data = client.get("/api/public/site").json()
    assert data["offer"] == {"on": True, "pct": 20, "total": 10, "left": 10}


def test_public_endpoints_do_not_need_the_csrf_header(client):
    assert client.post("/api/public/newsletter", json={"email": "a@example.com"}, headers={}).status_code == 200
    assert H  # admin endpoints do, see test_auth


def test_contact_confirmation_offers_chat_not_a_call(client, monkeypatch):
    from app import emails

    sent = []
    monkeypatch.setattr(emails, "send_email", lambda to, subject, title, body, **kw: sent.append((to, body)) or True)
    client.post("/api/public/leads", json={"kind": "contact", "name": "Dr. Blerta Hoxha", "email": "blerta@example.com", "services": ["Uebsajt"]})
    to, body = next(s for s in sent if s[0] == "blerta@example.com")
    assert "Faleminderit, Blerta." in body
    assert "rezerv" not in body.lower() and "bisedë 20" not in body
    assert "https://wa.me/38345964715" in body
