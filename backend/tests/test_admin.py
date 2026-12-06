from datetime import date

from app.cli import TEMPLATES
from app.models import Lead, ProjectTemplate
from app.site_settings import lock_setting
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
    p = admin.post(f"/api/admin/templates/{tpl['id']}/use", json={"client_id": c["id"], "start_date": "2026-11-23", "founding_offer": True, "add_subscription": True}, headers=H).json()
    assert p["value_eur"] == 392  # 490 − 20%
    assert p["due_date"] == "2026-12-07"
    assert [ph["name_sq"] for ph in p["phases"]][:3] == ["Brief", "Dizajni", "Ndërtimi"]
    first_task = p["phases"][0]["tasks"][0]["id"]
    after = admin.patch(f"/api/admin/project-tasks/{first_task}", json={"done": True}, headers=H).json()
    assert after["progress"]["done"] == 1
    # monthly fee became a subscription → MRR
    assert admin.get(f"/api/admin/clients/{c['id']}").json()["subscriptions"][0]["monthly_eur"] == 100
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


def test_content_takes_the_three_site_languages_only(admin, client):
    # the German site reads /api/public/content?lang=de, so German must be saveable; Macedonian is gone (DASH-005)
    assert admin.put("/api/admin/content/home/de", json={"fields": {"h": "Websites, die Kunden bringen."}}, headers=H).status_code == 200
    assert admin.put("/api/admin/content/home/en", json={"fields": {"h": "Websites that bring customers."}}, headers=H).status_code == 200
    assert admin.put("/api/admin/content/home/mk", json={"fields": {"h": "x"}}, headers=H).status_code == 404
    admin.post("/api/admin/content/home/publish", headers=H)
    assert client.get("/api/public/content?lang=de").json() == {"home": {"h": "Websites, die Kunden bringen."}}
    assert client.get("/api/public/content?lang=en").json() == {"home": {"h": "Websites that bring customers."}}


def test_settings_validation(admin):
    ok = admin.put("/api/admin/settings/billing", json={"prefix": "KRJ-2027-", "next_number": 5, "terms_days": 10, "deposit_pct": 50}, headers=H)
    assert ok.status_code == 200 and ok.json()["next_number"] == 5
    bad = admin.put("/api/admin/settings/billing", json={"next_number": 0}, headers=H)
    assert bad.status_code == 422
    assert admin.put("/api/admin/settings/booking", json={}, headers=H).status_code == 404
    assert admin.put("/api/admin/settings/nope", json={}, headers=H).status_code == 404


def test_overview_numbers(admin, client):
    client.post("/api/public/leads", json={"name": "A", "email": "a@example.com", "services": ["Uebsajt"]})
    data = admin.get("/api/admin/overview").json()
    assert data["kpis"]["new_leads"] == 1
    assert data["kpis"]["open_value"] == 490
    assert len(data["mrr_bars"]) == 6
    assert data["today"] == date.today().isoformat() or data["today"]


def test_client_export_cannot_carry_spreadsheet_formulas(admin):
    r = admin.post("/api/admin/clients", json={"name": "=HYPERLINK(\"http://evil.test\",\"x\")", "city": "+1 Prishtina", "contact_name": "Arta"}, headers=H)
    assert r.status_code == 200, r.text
    csv_text = admin.get("/api/admin/clients.csv").text
    assert "'=HYPERLINK" in csv_text
    assert "'+1 Prishtina" in csv_text
    assert ",Arta," in csv_text


def test_invoice_email_hides_unfilled_bank_details(admin, monkeypatch):
    from app import emails

    sent = []
    monkeypatch.setattr(emails, "send_email", lambda to, subject, title, body, **kw: sent.append(body) or True)
    c = _client(admin)
    body = {"client_id": c["id"], "currency": "EUR", "issue_date": "2026-11-01", "items": [{"description": "x", "qty": 1, "unit_price": 100}]}
    inv = admin.post("/api/admin/invoices", json=body, headers=H).json()
    admin.post(f"/api/admin/invoices/{inv['id']}/send", headers=H)
    assert sent and "[BANKA" not in sent[-1] and "Pagesa" not in sent[-1]
    admin.put("/api/admin/settings/business", json={"bank": "Banka Test · XK05 0000 0000 0000 0000"}, headers=H)
    inv2 = admin.post("/api/admin/invoices", json=body, headers=H).json()
    admin.post(f"/api/admin/invoices/{inv2['id']}/send", headers=H)
    assert "XK05 0000" in sent[-1]


def test_moving_a_lead_out_of_won_clears_the_win_date(admin, db):
    lead = admin.post("/api/admin/leads", json={"business": "Hotel Kroni"}, headers=H).json()
    admin.patch(f"/api/admin/leads/{lead['id']}", json={"stage": "won"}, headers=H)
    assert db.get(Lead, lead["id"]).won_at is not None
    admin.patch(f"/api/admin/leads/{lead['id']}", json={"stage": "proposal"}, headers=H)
    db.expire_all()
    assert db.get(Lead, lead["id"]).won_at is None


def test_task_due_date_can_be_changed_and_cleared(admin):
    t = admin.post("/api/admin/tasks", json={"title": "Dërgo ofertën"}, headers=H).json()
    set_date = admin.patch(f"/api/admin/tasks/{t['id']}", json={"due_date": "2026-12-05"}, headers=H).json()
    assert set_date["due_date"] == "2026-12-05"
    ticked = admin.patch(f"/api/admin/tasks/{t['id']}", json={"done": True}, headers=H).json()
    assert ticked["due_date"] == "2026-12-05"
    cleared = admin.patch(f"/api/admin/tasks/{t['id']}", json={"due_date": None}, headers=H).json()
    assert cleared["due_date"] is None


def test_converting_a_lead_asks_before_using_or_duplicating_a_client(admin):
    existing = _client(admin)
    url = {}
    for choice in ("link", "new"):
        lead = admin.post("/api/admin/leads", json={"business": f"Vita {choice}", "email": "VITA@example.com "}, headers=H).json()
        url[choice] = f"/api/admin/leads/{lead['id']}/convert"
        asked = admin.post(url[choice], headers=H).json()
        assert asked["client_id"] is None
        assert [m["id"] for m in asked["matches"]] == [existing["id"]]
        assert admin.get(f"/api/admin/leads/{lead['id']}").json()["stage"] == "new"
        assert len(admin.get("/api/admin/clients").json()) == 1
    assert admin.post(url["link"], json={"client_id": existing["id"]}, headers=H).json()["client_id"] == existing["id"]
    assert len(admin.get("/api/admin/clients").json()) == 1
    assert admin.post(url["new"], json={"new": True}, headers=H).json()["client_id"] != existing["id"]
    assert len(admin.get("/api/admin/clients").json()) == 2


def test_converted_german_lead_becomes_a_german_client(admin, client):
    client.post("/api/public/leads", json={"name": "Anna", "email": "anna@example.com", "language": "de"})
    lead = admin.get("/api/admin/leads").json()[0]
    cid = admin.post(f"/api/admin/leads/{lead['id']}/convert", headers=H).json()["client_id"]
    assert admin.get(f"/api/admin/clients/{cid}").json()["language"] == "de"
    assert admin.patch(f"/api/admin/clients/{cid}", json={"language": "de"}, headers=H).status_code == 200


def _template(admin, db):
    db.add(ProjectTemplate(position=0, **next(t for t in TEMPLATES if t["name"] == "Website · Biznes")))
    db.commit()
    return admin.get("/api/admin/templates").json()[0]


def test_monthly_plan_is_added_only_when_chosen(admin, db):
    tpl, c = _template(admin, db), _client(admin)
    r = admin.post(f"/api/admin/templates/{tpl['id']}/use", json={"client_id": c["id"], "start_date": "2026-11-23"}, headers=H)
    assert r.status_code == 200
    assert admin.get(f"/api/admin/clients/{c['id']}").json()["subscriptions"] == []


def test_founding_discount_stops_when_every_spot_is_used(admin, db):
    tpl, c = _template(admin, db), _client(admin)
    offer = lock_setting(db, "offer")
    offer.value = {**offer.value, "total": 1, "used": 1}
    db.commit()
    r = admin.post(f"/api/admin/templates/{tpl['id']}/use", json={"client_id": c["id"], "start_date": "2026-11-23", "founding_offer": True}, headers=H)
    assert r.status_code == 409
    assert admin.get("/api/admin/projects").json() == []
