"""DASH-022 / TEST-003 / TEST-012: the do-not-contact list keeps the promises on /privatesia.

- "stop" in any channel: no more messages, the contact is deleted within 8 days, only the business name is kept;
- outreach contacts (we wrote first) that never answer are deleted 3 months after the last change.
"""

from datetime import timedelta

from app import stoplist
from app.db import utcnow
from app.models import AuditLog, DoNotContact, Lead
from tests.conftest import H

CRON = {"Authorization": "Bearer test-cron-secret"}
PRIVACY = (stoplist.__file__.rsplit("backend", 1)[0] + "frontend/src/app/(site)/privatesia/page.tsx")


def _lead(admin, **kw):
    body = {"business": "Kafe Vita", "contact_name": "Arta", "email": "arta@example.com", "source": "Instagram", **kw}
    r = admin.post("/api/admin/leads", json=body, headers=H)
    assert r.status_code == 200, r.text
    return r.json()


def test_business_names_match_however_they_are_typed():
    assert stoplist.key("  Kafe   VITA. ") == stoplist.key("kafe vita") == "kafe vita"
    assert stoplist.key("Ëmbëlsira Çika") == "ëmbëlsira çika"
    assert stoplist.key("   ") == ""


def test_stop_ends_contact_and_keeps_only_the_business_name(admin, db):
    lead = _lead(admin, outreach=True)
    r = admin.post(f"/api/admin/leads/{lead['id']}/stop", headers=H)
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["stopped_at"] and d["stage"] == "lost" and d["on_stop_list"] is True
    assert "Said stop" in d["activity"][-1]["text"]
    rows = db.query(DoNotContact).all()
    assert [(x.business, x.key) for x in rows] == [("Kafe Vita", "kafe vita")]
    # the audit line names the business only, never the person or their address
    line = db.query(AuditLog).filter(AuditLog.action == "lead.stop").one()
    assert "Kafe Vita" in line.detail and "Arta" not in line.detail and "arta@" not in line.detail


def test_stopped_lead_cannot_be_moved_on_or_marked_for_outreach(admin):
    lead = _lead(admin)
    admin.post(f"/api/admin/leads/{lead['id']}/stop", headers=H)
    assert admin.patch(f"/api/admin/leads/{lead['id']}", json={"stage": "contacted"}, headers=H).status_code == 409
    assert admin.patch(f"/api/admin/leads/{lead['id']}", json={"outreach": True}, headers=H).status_code == 409
    # a client is never deleted, so a stopped contact can't become one
    assert admin.post(f"/api/admin/leads/{lead['id']}/convert", json={"new": True}, headers=H).status_code == 409
    # a note is still fine
    assert admin.patch(f"/api/admin/leads/{lead['id']}", json={"notes": "Confirmed in writing"}, headers=H).status_code == 200


def test_listed_business_cannot_be_added_as_outreach_but_may_write_first(admin, client, db):
    admin.post(f"/api/admin/leads/{_lead(admin)['id']}/stop", headers=H)
    r = admin.post("/api/admin/leads", json={"business": "KAFE VITA!", "outreach": True}, headers=H)
    assert r.status_code == 409
    assert "do-not-contact" in r.json()["detail"]
    other = _lead(admin, business="Pasticeri Dua")
    assert admin.patch(f"/api/admin/leads/{other['id']}", json={"business": "Kafe Vita", "outreach": True}, headers=H).status_code == 409
    # an outreach lead renamed to a listed business is refused too; saving it unchanged is fine
    cold = _lead(admin, business="Pasticeri Ema", outreach=True)
    assert admin.patch(f"/api/admin/leads/{cold['id']}", json={"business": "kafe vita"}, headers=H).status_code == 409
    assert admin.patch(f"/api/admin/leads/{cold['id']}", json={"business": "Pasticeri Ema", "outreach": True}, headers=H).status_code == 200
    # they wrote to us: we may answer, and the lead says so
    inbound = _lead(admin, business="Kafe Vita", email="new@example.com")
    assert inbound["on_stop_list"] is True
    r = client.post("/api/public/leads", json={"kind": "contact", "name": "Arta", "business": "kafe vita", "email": "arta2@example.com"})
    assert r.status_code == 200, r.text
    lead = db.get(Lead, r.json()["id"])
    assert any("do-not-contact list" in a.text for a in lead.activity)


def test_a_client_is_never_stopped_by_this_button(admin):
    lead = _lead(admin)
    admin.post(f"/api/admin/leads/{lead['id']}/convert", json={"new": True}, headers=H)
    assert admin.post(f"/api/admin/leads/{lead['id']}/stop", headers=H).status_code == 409


def test_daily_job_deletes_what_the_privacy_page_promises(admin, client, db):
    now = utcnow()
    ids = {}
    for name, kw in {
        "stopped long ago": {},
        "stopped yesterday": {},
        "outreach silent": {"outreach": True},
        "outreach answered": {"outreach": True, "stage": "proposal"},
        "outreach recent": {"outreach": True},
        "wrote first": {},
    }.items():
        ids[name] = _lead(admin, business=name.title(), email=f"{name.replace(' ', '')}@example.com", **kw)["id"]
    for name in ("stopped long ago", "stopped yesterday"):
        admin.post(f"/api/admin/leads/{ids[name]}/stop", headers=H)
    db.expire_all()
    db.get(Lead, ids["stopped long ago"]).stopped_at = now - timedelta(days=stoplist.STOP_DELETE_DAYS, hours=1)
    db.get(Lead, ids["stopped yesterday"]).stopped_at = now - timedelta(days=1)
    for name in ("outreach silent", "outreach answered", "wrote first"):
        db.get(Lead, ids[name]).updated_at = now - timedelta(days=stoplist.NO_REPLY_DAYS + 1)
    db.commit()

    r = client.get("/api/cron/reminders", headers=CRON)
    assert r.status_code == 200, r.text
    assert r.json()["stopped_deleted"] == 1 and r.json()["no_reply_deleted"] == 1
    db.expire_all()
    left = {l.business for l in db.query(Lead).all()}
    assert left == {"Stopped Yesterday", "Outreach Answered", "Outreach Recent", "Wrote First"}
    # the business names stay on the list after the contacts are gone
    assert {x.business for x in db.query(DoNotContact).all()} == {"Stopped Long Ago", "Stopped Yesterday"}
    run = db.query(AuditLog).filter(AuditLog.action == "cron.run").one()
    assert "1 contacts who said stop and 1 unanswered outreach contacts deleted" in run.detail


def test_the_list_can_be_read_and_a_mistake_removed(admin, db):
    admin.post(f"/api/admin/leads/{_lead(admin)['id']}/stop", headers=H)
    rows = admin.get("/api/admin/do-not-contact").json()
    assert [r["business"] for r in rows] == ["Kafe Vita"]
    assert admin.delete(f"/api/admin/do-not-contact/{rows[0]['id']}", headers=H).status_code == 200
    assert admin.get("/api/admin/do-not-contact").json() == []
    assert db.query(AuditLog).filter(AuditLog.action == "stoplist.remove").count() == 1


def test_the_numbers_match_the_privacy_page():
    text = open(PRIVACY, encoding="utf-8").read()
    assert "e fshijmë kontaktin brenda 8 ditësh" in text and stoplist.STOP_DELETE_DAYS < 8
    assert "i fshijmë 3 muaj pas mesazhit të fundit" in text and stoplist.NO_REPLY_DAYS == 90
    assert "Mbajmë vetëm emrin e biznesit" in text
