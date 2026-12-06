"""DASH-021 (part): a lead shows other leads and clients with the same email or phone, and two leads merge into one."""

from app import duplicates
from app.models import AuditLog, ChatConversation, Lead, LeadActivity
from tests.conftest import H


def _lead(admin, **kw):
    r = admin.post("/api/admin/leads", json={"business": "Kafe Vita", **kw}, headers=H)
    assert r.status_code == 200, r.text
    return r.json()


def test_phone_and_email_keys():
    assert duplicates.phone_key("+383 45 964 715") == duplicates.phone_key("045964715") == duplicates.phone_key("00383-45-964-715") == "45964715"
    assert duplicates.phone_key("123") == "" and duplicates.email_key("  Arta@Example.com ") == "arta@example.com"


def test_lead_shows_same_person_elsewhere(admin):
    a = _lead(admin, email="arta@example.com", phone="+383 45 964 715")
    b = _lead(admin, business="Vita (Instagram)", phone="045 964 715")
    _lead(admin, business="Someone else", email="other@example.com", phone="044 111 222")
    c = _lead(admin, business="Vita client", email="ARTA@example.com")
    admin.post(f"/api/admin/leads/{c['id']}/convert", json={"new": True}, headers=H)
    d = admin.get(f"/api/admin/leads/{a['id']}").json()["duplicates"]
    assert sorted(x["id"] for x in d["leads"]) == sorted([b["id"], c["id"]])
    assert [x["name"] for x in d["clients"]] == ["Vita client"]
    assert admin.get(f"/api/admin/leads/{_lead(admin, business='No contact')['id']}").json()["duplicates"] == {"leads": [], "clients": []}


def test_merge_moves_everything_and_deletes_the_other(admin, db):
    a = _lead(admin, email="arta@example.com", notes="Do sajt", outreach=True)
    b = _lead(admin, contact_name="Arta", phone="045 964 715", notes="Shkroi në Instagram", value_eur=490, next_action="Dërgo ofertën", next_action_on="2026-12-08")
    conv = ChatConversation(token="t-merge", visitor="v", messages=[], channel="widget", lead_id=b["id"])
    db.add(conv)
    db.commit()
    r = admin.post(f"/api/admin/leads/{a['id']}/merge", json={"from_id": b["id"]}, headers=H)
    assert r.status_code == 200, r.text
    m = r.json()
    assert (m["contact_name"], m["phone"], m["value_eur"]) == ("Arta", "045 964 715", 490)
    assert m["notes"] == "Do sajt\n\nShkroi në Instagram"
    assert m["outreach"] is False  # one of them wrote to us first
    assert (m["next_action"], m["next_action_on"]) == ("Dërgo ofertën", "2026-12-08")
    assert any("Merged lead" in x["text"] for x in m["activity"]) and any("Lead added by hand" in x["text"] for x in m["activity"][:2])
    db.expire_all()
    assert db.get(Lead, b["id"]) is None
    assert db.query(ChatConversation).filter_by(token="t-merge").one().lead_id == a["id"]
    assert db.query(LeadActivity).filter_by(lead_id=a["id"]).count() == 3
    assert db.query(AuditLog).filter(AuditLog.action == "lead.merge").count() == 1


def test_merge_refusals(admin):
    a, b = _lead(admin), _lead(admin)
    assert admin.post(f"/api/admin/leads/{a['id']}/merge", json={"from_id": a["id"]}, headers=H).status_code == 422
    admin.post(f"/api/admin/leads/{b['id']}/convert", json={"new": True}, headers=H)
    r = admin.post(f"/api/admin/leads/{a['id']}/merge", json={"from_id": b["id"]}, headers=H)
    assert r.status_code == 409 and "merge this one into it" in r.json()["detail"]
    c = _lead(admin)
    admin.post(f"/api/admin/leads/{c['id']}/stop", headers=H)
    assert admin.post(f"/api/admin/leads/{a['id']}/merge", json={"from_id": c["id"]}, headers=H).status_code == 409
