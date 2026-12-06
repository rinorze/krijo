"""DASH-020 / ARC-004 / TEST-004: offers from the price list, 50/50, sent → accepted creates the project and the
first-payment task."""

import json

from app import price_list, proposals
from app.models import AuditLog, Lead, Project, ProjectTemplate, Proposal, Task
from tests.conftest import H


def _lead(admin, **kw):
    r = admin.post("/api/admin/leads", json={"business": "Kafe Vita", "city": "Vushtrri", "contact_name": "Arta", **kw}, headers=H)
    assert r.status_code == 200, r.text
    return r.json()


def _offer(admin, lead_id, items, **kw):
    r = admin.post("/api/admin/proposals", json={"lead_id": lead_id, "title": "Uebsajti i Kafe Vitës", "items": items, **kw}, headers=H)
    assert r.status_code == 200, r.text
    return r.json()


def test_the_backend_price_list_is_the_site_price_list():
    assert price_list.PRICES == json.loads(price_list.SOURCE.read_text("utf-8")), "run: python -m app.price_list"
    keys = {c["key"] for c in price_list.catalog()}
    assert {"web.start", "web.biznes", "web.dyqan", "addons.page", "care.standard", "ai.start", "ai.start.monthly"} <= keys


def test_totals_follow_the_price_list_rush_discount_and_50_50(admin):
    lead = _lead(admin)
    o = _offer(
        admin,
        lead["id"],
        [
            {"key": "web.biznes"},
            {"key": "addons.page", "qty": 2},
            {"key": "addons.booking"},
            {"key": "care.standard"},
            {"key": "custom", "name": "Përkthim i menysë", "unit_eur": 45},
            {"key": "web.start", "unit_eur": 1},  # a catalog line ignores a sent price and takes the list price
        ],
        rush=True,
        discount_pct=20,
        discount_label="Oferta e themelimit",
    )
    P = price_list.PRICES
    one = P["web"]["biznes"]["eur"] + 2 * P["addons"]["page"] + P["addons"]["booking"] + 45 + P["web"]["start"]["eur"]
    rush = round((P["web"]["biznes"]["eur"] + P["web"]["start"]["eur"]) * P["addons"]["rushPct"] / 100)
    t = o["totals"]
    assert (t["one_off"], t["rush"], t["monthly"]) == (one, rush, P["care"]["standard"])
    assert t["discount"] == int((one + rush) * 0.2 + 0.5) and t["total"] == one + rush - t["discount"]
    assert t["first_half"] + t["second_half"] == t["total"] and t["first_half"] - t["second_half"] in (0, 1)
    assert o["number"].startswith("KRIJO-OF-") and o["status"] == "draft" and o["valid_until"]


def test_odd_total_first_half_rounds_up():
    p = Proposal(rush=False, discount_pct=0)
    p.items = []
    from app.models import ProposalItem

    p.items = [ProposalItem(key="custom", name="x", qty=1, unit_eur=245, package=False, monthly=False)]
    t = proposals.totals(p)
    assert (t["first_half"], t["second_half"]) == (123, 122)


def test_unknown_or_unnamed_lines_are_refused(admin):
    lead = _lead(admin)
    r = admin.post("/api/admin/proposals", json={"lead_id": lead["id"], "title": "X", "items": [{"key": "web.gold"}]}, headers=H)
    assert r.status_code == 422
    r = admin.post("/api/admin/proposals", json={"lead_id": lead["id"], "title": "X", "items": [{"key": "custom", "name": " "}]}, headers=H)
    assert r.status_code == 422
    r = admin.post("/api/admin/proposals", json={"title": "X", "items": []}, headers=H)
    assert r.status_code == 422


def test_sent_moves_the_lead_to_proposal_and_locks_the_offer(admin, db):
    lead = _lead(admin)
    o = _offer(admin, lead["id"], [{"key": "web.start"}])
    assert admin.patch(f"/api/admin/proposals/{o['id']}", json={"items": [{"key": "web.biznes"}]}, headers=H).json()["totals"]["total"] == 490
    r = admin.post(f"/api/admin/proposals/{o['id']}/sent", headers=H)
    assert r.status_code == 200 and r.json()["status"] == "sent"
    l = db.get(Lead, lead["id"])
    db.refresh(l)
    assert l.stage == "proposal" and any(a.text == "Moved from New to Proposal" for a in l.activity)
    assert admin.patch(f"/api/admin/proposals/{o['id']}", json={"title": "Tjetër"}, headers=H).status_code == 409
    assert admin.delete(f"/api/admin/proposals/{o['id']}", headers=H).status_code == 409
    # the KPI panel now counts it as an offer
    assert admin.get("/api/admin/kpis").json()["offers"] == 1


def test_accept_needs_a_client_then_creates_project_and_first_payment_task(admin, db):
    lead = _lead(admin)
    o = _offer(admin, lead["id"], [{"key": "web.start"}, {"key": "addons.lang"}])
    assert admin.post(f"/api/admin/proposals/{o['id']}/accept", headers=H).status_code == 409  # still a draft
    admin.post(f"/api/admin/proposals/{o['id']}/sent", headers=H)
    r = admin.post(f"/api/admin/proposals/{o['id']}/accept", headers=H)
    assert r.status_code == 409 and "Convert the lead" in r.json()["detail"]
    admin.post(f"/api/admin/leads/{lead['id']}/convert", json={"new": True}, headers=H)
    r = admin.post(f"/api/admin/proposals/{o['id']}/accept", headers=H)
    assert r.status_code == 200, r.text
    acc = r.json()
    assert acc["status"] == "accepted" and acc["client_id"] and acc["project_id"]
    proj = db.get(Project, acc["project_id"])
    assert proj.value_eur == 350 and proj.name == "Uebsajti i Kafe Vitës" and len(proj.phases) == 4
    task = db.query(Task).one()
    assert "175 €" in task.title and acc["number"] in task.title
    assert db.query(AuditLog).filter(AuditLog.action == "proposal.accept").count() == 1


def test_decline_and_delete_drafts(admin):
    lead = _lead(admin)
    a = _offer(admin, lead["id"], [{"key": "web.start"}])
    b = _offer(admin, lead["id"], [{"key": "web.start"}])
    assert a["number"] != b["number"]
    admin.post(f"/api/admin/proposals/{a['id']}/sent", headers=H)
    assert admin.post(f"/api/admin/proposals/{a['id']}/decline", headers=H).json()["status"] == "declined"
    assert admin.delete(f"/api/admin/proposals/{b['id']}", headers=H).status_code == 200
    assert [p["id"] for p in admin.get(f"/api/admin/proposals?lead_id={lead['id']}").json()] == [a["id"]]


def test_stopped_contacts_get_no_offer(admin):
    lead = _lead(admin)
    admin.post(f"/api/admin/leads/{lead['id']}/stop", headers=H)
    r = admin.post("/api/admin/proposals", json={"lead_id": lead["id"], "title": "X", "items": []}, headers=H)
    assert r.status_code == 409


def test_offer_text_has_the_numbers_and_follows_the_paper(admin):
    lead = _lead(admin)
    o = _offer(admin, lead["id"], [{"key": "web.biznes"}, {"key": "care.baza"}], understood="Keni vetëm Instagram.", days=14)
    text = admin.get(f"/api/admin/proposals/{o['id']}/text").json()["text"]
    for part in (
        f"Oferta nr.: {o['number']}",
        "Për: Kafe Vita, Vushtrri",
        "Kontakti: Arta",
        "Çfarë kuptuam\nKeni vetëm Instagram.",
        "Paketa Biznes: 490 €",
        "Totali: 490 €",
        "Plani i mirëmbajtjes Baza: 100 € / muaj",
        "14 ditë pune",
        "50% paradhënie: 245 €",
        "50% para lansimit: 245 €",
        f"\"E pranoj ofertën nr. {o['number']}\"",
        "Nuk ofrojmë këste.",
    ):
        assert part in text, part
    assert "TVSH" not in text and "brenda" not in text.lower()


def test_proposals_need_a_signed_in_admin(client):
    assert client.get("/api/admin/proposals", headers=H).status_code in (401, 403)
    assert client.get("/api/admin/price-list", headers=H).status_code in (401, 403)


def test_an_accepted_offer_starts_at_the_first_phase(admin, db):
    """A phase without tasks counts as finished, so the project must get tasks; from its template when one fits."""
    from app.routers.admin_proposals import TEMPLATE_FOR
    from app.seed_data import TEMPLATES

    assert set(TEMPLATE_FOR.values()) <= {t["name"] for t in TEMPLATES}
    seeded = next(t for t in TEMPLATES if t["name"] == TEMPLATE_FOR["web.biznes"])
    db.add(ProjectTemplate(**seeded))
    db.commit()
    projects = []
    for key in ("web.biznes", "addons.lang"):
        lead = _lead(admin)
        o = _offer(admin, lead["id"], [{"key": key}])
        admin.post(f"/api/admin/proposals/{o['id']}/sent", headers=H)
        admin.post(f"/api/admin/leads/{lead['id']}/convert", json={"new": True}, headers=H)
        acc = admin.post(f"/api/admin/proposals/{o['id']}/accept", headers=H).json()
        projects.append(admin.get(f"/api/admin/projects/{acc['project_id']}").json())
    from_template, plain = projects
    assert len(from_template["phases"]) == len(seeded["phases"])
    assert [t["title"] for t in from_template["phases"][0]["tasks"]] == seeded["phases"][0]["tasks"]
    assert [ph["name_en"] for ph in plain["phases"]] == ["Brief", "Design", "Build", "Launch"]
    assert all(ph["tasks"] for ph in plain["phases"])
    listed = {p["id"]: p for p in admin.get("/api/admin/projects").json()}
    assert listed[from_template["id"]]["stage"] == seeded["phases"][0]["en"]
    assert listed[plain["id"]]["stage"] == "Brief"


def test_offer_text_carries_what_the_print_page_needs(admin):
    lead = _lead(admin)
    o = _offer(admin, lead["id"], [{"key": "web.start"}])
    t = admin.get(f"/api/admin/proposals/{o['id']}/text").json()
    assert t["ref"] == o["number"] and t["title"] == o["title"] and t["to"] == lead["business"]
    assert t["langs"] == ["sq"] and o["number"] in t["text"]
