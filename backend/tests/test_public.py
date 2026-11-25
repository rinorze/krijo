from datetime import date, timedelta

import pytest

from app.models import Booking, Lead, Subscriber
from tests.conftest import H


def test_contact_lead_is_saved_with_activity(client, db):
    r = client.post(
        "/api/public/leads",
        json={"kind": "contact", "services": ["Uebsajt", "AI chatbot"], "budget": "€500–1.000", "name": "Arta Krasniqi", "business": "Vita Dental", "email": "arta@example.com"},
    )
    assert r.status_code == 200, r.text
    lead = db.get(Lead, r.json()["id"])
    assert lead.business == "Vita Dental"
    assert lead.value_eur == 790 + 590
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


@pytest.fixture
def public_booking(monkeypatch):
    from app import site_settings

    monkeypatch.setitem(site_settings.DEFAULTS["booking"], "public", True)


def test_public_booking_is_off_by_default(client):
    assert client.get("/api/public/booking/slots").status_code == 404
    r = client.post("/api/public/bookings", json={"day": date.today().isoformat(), "time": "10:00", "name": "X", "email": "x@example.com"})
    assert r.status_code == 404


def _first_slot(client):
    days = client.get("/api/public/booking/slots?days=21").json()["days"]
    for d in days:
        if d["slots"]:
            return d["date"], d["slots"][0]
    raise AssertionError("no free slot in the next 3 weeks")


def test_booking_creates_booking_and_lead_and_blocks_the_slot(client, db, public_booking):
    day, time = _first_slot(client)
    body = {"day": day, "time": time, "channel": "Video", "name": "Mira D.", "email": "mira@example.com", "business": "Furra"}
    r = client.post("/api/public/bookings", json=body)
    assert r.status_code == 200, r.text
    b = db.get(Booking, r.json()["id"])
    assert b.channel == "video" and b.lead_id
    assert (b.ends_at - b.starts_at) == timedelta(minutes=20)
    # same slot again is refused
    again = client.post("/api/public/bookings", json={**body, "email": "other@example.com"})
    assert again.status_code == 409
    # and no longer offered
    days = client.get(f"/api/public/booking/slots?start={day}&days=1").json()["days"]
    assert time not in days[0]["slots"]


def test_booking_outside_hours_is_refused(client, public_booking):
    sunday = date.today() + timedelta(days=(6 - date.today().weekday()) or 7)
    r = client.post("/api/public/bookings", json={"day": sunday.isoformat(), "time": "10:00", "channel": "video", "name": "X", "email": "x@example.com"})
    assert r.status_code == 409


def test_chat_fallback_answers_in_albanian(client):
    r = client.post("/api/public/chat", json={"message": "Sa kushton nje uebsajt?"})
    assert r.status_code == 200
    data = r.json()
    assert "€390" in data["reply"]
    r2 = client.post("/api/public/chat", json={"message": "faleminderit", "conversation": data["conversation"]})
    assert r2.json()["conversation"] == data["conversation"]


def test_site_info_shows_founding_spots(client):
    data = client.get("/api/public/site").json()
    assert data["offer"] == {"on": True, "pct": 20, "total": 10, "left": 10}


def test_public_endpoints_do_not_need_the_csrf_header(client):
    assert client.post("/api/public/newsletter", json={"email": "a@example.com"}, headers={}).status_code == 200
    assert H  # admin endpoints do, see test_auth
