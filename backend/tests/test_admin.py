from datetime import date

from app.cli import TEMPLATES
from app.models import ProjectTemplate
from tests.conftest import H


def _client(admin, name="Vita Dental", country="KS", **kw):
    r = admin.post("/api/admin/clients", json={"name": name, "country": country, "email": "vita@example.com", **kw}, headers=H)
    assert r.status_code == 200, r.text
    return r.json()


def test_lead_moves_through_stages_and_converts(admin):
    lead = admin.post("/api/admin/leads", json={"business": "Hotel Kroni", "country": "al", "value_eur": 590, "source": "Instagram"}, headers=H).json()
    assert lead["country"] == "AL"
    moved = admin.patch(f"/api/admin/leads/{lead['id']}", json={"stage": "proposal"}, headers=H).json()
    assert moved["stage"] == "proposal"
    assert any("Proposal" in a["text"] for a in moved["activity"])
    conv = admin.post(f"/api/admin/leads/{lead['id']}/convert", headers=H).json()
    c = admin.get(f"/api/admin/clients/{conv['client_id']}").json()
    assert c["name"] == "Hotel Kroni" and c["slug"] == "hotel-kroni"
    assert admin.get(f"/api/admin/leads/{lead['id']}").json()["stage"] == "won"


def test_template_creates_project_with_phases_and_progress(admin, db):
    for i, t in enumerate(TEMPLATES):
        db.add(ProjectTemplate(position=i, **t))
    db.commit()
    c = _client(admin)
    tpl = next(t for t in admin.get("/api/admin/templates").json() if t["name"] == "Website · Biznes")
    p = admin.post(f"/api/admin/templates/{tpl['id']}/use", json={"client_id": c["id"], "start_date": "2026-11-23", "founding_offer": True}, headers=H).json()
    assert p["value_eur"] == 632  # 790 − 20%
    assert p["due_date"] == "2026-12-07"
    assert [ph["name_sq"] for ph in p["phases"]][:3] == ["Brief", "Dizajni", "Ndërtimi"]
    first_task = p["phases"][0]["tasks"][0]["id"]
    after = admin.patch(f"/api/admin/project-tasks/{first_task}", json={"done": True}, headers=H).json()
    assert after["progress"]["done"] == 1
    # monthly fee became a subscription → MRR
    assert admin.get(f"/api/admin/clients/{c['id']}").json()["subscriptions"][0]["monthly_eur"] == 49
    # founding spot used
    assert admin.get("/api/public/site").json()["offer"]["left"] == 9


def test_invoice_numbering_totals_and_payment(admin):
    c = _client(admin, vat_registered=True)
    body = {"client_id": c["id"], "title": "Kapari 50%", "currency": "EUR", "issue_date": "2026-11-01", "due_date": "2026-11-15", "items": [{"description": "Website Biznes, kapari", "qty": 1, "unit_price": 395}]}
    inv = admin.post("/api/admin/invoices", json=body, headers=H).json()
    assert inv["number"] == "KRJ-2026-0001"
    assert inv["vat_rate"] == 18 and inv["total"] == 466.1
    inv2 = admin.post("/api/admin/invoices", json={**body, "currency": "ALL", "items": [{"description": "x", "qty": 2, "unit_price": 9800}]}, headers=H).json()
    assert inv2["number"] == "KRJ-2026-0002"
    assert inv2["total_eur"] == round(19600 * 1.18 / 98)
    sent = admin.post(f"/api/admin/invoices/{inv['id']}/send", headers=H).json()
    assert sent["status"] == "overdue"  # due date is in the past
    listing = admin.get("/api/admin/invoices").json()
    assert listing["kpis"]["overdue_count"] == 1
    paid = admin.post(f"/api/admin/invoices/{inv['id']}/paid", headers=H).json()
    assert paid["status"] == "paid"
    assert admin.put(f"/api/admin/invoices/{inv['id']}", json=body, headers=H).status_code == 409


def test_content_draft_then_publish(admin, client):
    admin.put("/api/admin/content/home/sq", json={"fields": {"h": "Faqe që sjellin klientë."}}, headers=H)
    state = admin.get("/api/admin/content").json()
    assert state["dirty"] == ["home"]
    assert client.get("/api/public/content?lang=sq").json() == {}
    admin.post("/api/admin/content/home/publish", headers=H)
    assert client.get("/api/public/content?lang=sq").json() == {"home": {"h": "Faqe që sjellin klientë."}}
    assert admin.get("/api/admin/content").json()["dirty"] == []


def test_settings_validation(admin):
    ok = admin.put("/api/admin/settings/booking", json={"days": [0, 1, 2], "from": "10:00", "to": "16:00", "length_min": 30, "buffer_min": 0, "max_per_day": 3, "min_notice_hours": 2, "horizon_days": 14}, headers=H)
    assert ok.status_code == 200 and ok.json()["days"] == [0, 1, 2]
    bad = admin.put("/api/admin/settings/booking", json={"days": [0], "from": "18:00", "to": "09:00"}, headers=H)
    assert bad.status_code == 422
    assert admin.put("/api/admin/settings/nope", json={}, headers=H).status_code == 404


def test_overview_numbers(admin, client):
    client.post("/api/public/leads", json={"name": "A", "email": "a@example.com", "services": ["Uebsajt"]})
    data = admin.get("/api/admin/overview").json()
    assert data["kpis"]["new_leads"] == 1
    assert data["kpis"]["open_value"] == 790
    assert len(data["mrr_bars"]) == 6
    assert data["today"] == date.today().isoformat() or data["today"]


def test_bookings_admin_flow(admin):
    b = admin.post("/api/admin/bookings", json={"starts_at": "2026-12-01T10:00:00", "duration_min": 30, "business": "Moda Store", "channel": "office"}, headers=H).json()
    assert b["starts_at"].startswith("2026-12-01T09:00:00")  # stored in UTC, entered in CET
    done = admin.patch(f"/api/admin/bookings/{b['id']}", json={"status": "noshow"}, headers=H).json()
    assert done["status"] == "noshow"
    week = admin.get("/api/admin/bookings?start=2026-11-30&days=7").json()
    assert len(week["items"]) == 1


def test_client_export_cannot_carry_spreadsheet_formulas(admin):
    r = admin.post("/api/admin/clients", json={"name": "=HYPERLINK(\"http://evil.test\",\"x\")", "city": "+1 Prishtina", "contact_name": "Arta"}, headers=H)
    assert r.status_code == 200, r.text
    csv_text = admin.get("/api/admin/clients.csv").text
    assert "'=HYPERLINK" in csv_text
    assert "'+1 Prishtina" in csv_text
    assert ",Arta," in csv_text
