"""Bulk import of researched leads: skips duplicates and the do-not-contact list, marks rows as outreach."""

from app.models import AuditLog, Lead
from tests.conftest import H


def _import(admin, rows, **kw):
    r = admin.post("/api/admin/leads/import", json={"rows": rows, **kw}, headers=H)
    assert r.status_code == 200, r.text
    return r.json()


def test_import_adds_outreach_leads_with_website_and_notes(admin, db):
    out = _import(admin, [
        {"business": "Hotel Ura", "email": "info@hotelura.example", "city": "Vushtrri", "country": "ks",
         "website": "http://hotelura.example", "service": "Ridizajn", "notes": "No HTTPS; not built for phones"},
        {"business": "Kafe Lisi", "phone": "+383 44 000 000"},
    ])
    assert out == {"added": 2, "skipped": []}
    lead = db.query(Lead).filter(Lead.business == "Hotel Ura").one()
    assert lead.outreach is True and lead.stage == "new" and lead.source == "Research"
    assert lead.country == "KS" and lead.website == "http://hotelura.example" and "HTTPS" in lead.notes
    assert "Imported" in lead.activity[0].text
    line = db.query(AuditLog).filter(AuditLog.action == "lead.import").one()
    assert "Imported 2" in line.detail and "info@" not in line.detail


def test_import_skips_duplicates_nameless_rows_and_the_stop_list(admin):
    first = admin.post("/api/admin/leads", json={"business": "Kafe Vita", "email": "arta@example.com"}, headers=H).json()
    admin.post(f"/api/admin/leads/{first['id']}/stop", headers=H)
    admin.post("/api/admin/leads", json={"business": "Studio Ela", "email": "ela@example.com"}, headers=H)
    out = _import(admin, [
        {"business": "KAFE VITA."},  # said stop
        {"business": "Other name", "email": "ELA@example.com"},  # same email as an existing lead
        {"business": "studio  ela"},  # same business
        {"email": "nobody@example.com"},  # no name
        {"business": "Furra Jona"},
        {"business": "Furra Jona"},  # twice in one file
    ])
    assert out["added"] == 1
    assert [s["reason"] for s in out["skipped"]] == [
        "On the do-not-contact list", "Already a lead", "Already a lead", "No business or contact name", "Already a lead"]


def test_import_caps_the_file_at_500_rows(admin):
    r = admin.post("/api/admin/leads/import", json={"rows": [{"business": f"B{i}"} for i in range(501)]}, headers=H)
    assert r.status_code == 422
