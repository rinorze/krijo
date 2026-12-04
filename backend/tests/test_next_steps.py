"""DASH-024: every open lead and running project has a next step; Overview lists what is due, late or missing."""

from datetime import timedelta

from app.db import utcnow
from app.models import Lead, Project
from tests.conftest import H
from tests.test_portal import _portal_login, _setup_client, codes  # noqa: F401  (codes is a fixture)


def _lead(admin, **kw):
    r = admin.post("/api/admin/leads", json={"business": "Kafe Vita", **kw}, headers=H)
    assert r.status_code == 200, r.text
    return r.json()


def _steps(admin):
    return {(s["kind"], s["name"]): s for s in admin.get("/api/admin/overview").json()["next_steps"]}


def test_next_step_is_saved_on_leads_and_projects(admin):
    lead = _lead(admin, next_action="Dërgo ofertën", next_action_on="2026-12-10")
    assert (lead["next_action"], lead["next_action_on"]) == ("Dërgo ofertën", "2026-12-10")
    r = admin.patch(f"/api/admin/leads/{lead['id']}", json={"next_action": "", "next_action_on": None}, headers=H)
    assert (r.json()["next_action"], r.json()["next_action_on"]) == ("", None)
    _, p = _setup_client(admin)
    r = admin.patch(f"/api/admin/projects/{p['id']}", json={"next_action": "Pyet për fotot", "next_action_on": "2026-12-05"}, headers=H)
    assert r.status_code == 200 and r.json()["next_action"] == "Pyet për fotot"
    assert admin.patch(f"/api/admin/leads/{lead['id']}", json={"next_action": "x" * 201}, headers=H).status_code == 422


def test_overview_lists_late_today_and_missing_in_that_order(admin, db):
    today = admin.get("/api/admin/overview").json()["today"]
    from datetime import date

    t = date.fromisoformat(today)
    late = _lead(admin, business="Late", next_action="Shkruaj", next_action_on=(t - timedelta(days=2)).isoformat())
    _lead(admin, business="Today", next_action="Thirr", next_action_on=today)
    _lead(admin, business="Later", next_action="Prit", next_action_on=(t + timedelta(days=3)).isoformat())
    missing = _lead(admin, business="Missing")
    _lead(admin, business="Brand new")
    _lead(admin, business="Won one", stage="won")
    stopped = _lead(admin, business="Stopped", next_action_on=(t - timedelta(days=5)).isoformat())
    admin.post(f"/api/admin/leads/{stopped['id']}/stop", headers=H)
    _, p = _setup_client(admin)
    old = utcnow() - timedelta(hours=25)
    db.get(Lead, missing["id"]).created_at = old
    db.get(Lead, late["id"]).created_at = old
    db.get(Project, p["id"]).created_at = old
    db.commit()

    steps = admin.get("/api/admin/overview").json()["next_steps"]
    assert [(s["name"], s["state"]) for s in steps] == [
        ("Late", "late"),
        ("Today", "today"),
        ("Missing", "missing"),
        ("Vita Dental · Uebsajt Biznes", "missing"),
    ]
    assert steps[0]["kind"] == "lead" and steps[0]["text"] == "Shkruaj" and steps[-1]["kind"] == "project"

    # a done project and a lead that got a later date drop off the list
    admin.patch(f"/api/admin/projects/{p['id']}", json={"status": "done"}, headers=H)
    admin.patch(f"/api/admin/leads/{missing['id']}", json={"next_action": "Ndiq", "next_action_on": (t + timedelta(days=1)).isoformat()}, headers=H)
    assert [s["name"] for s in admin.get("/api/admin/overview").json()["next_steps"]] == ["Late", "Today"]


def test_clients_never_see_the_next_step(admin, codes):  # noqa: F811
    _, p = _setup_client(admin)
    admin.patch(f"/api/admin/projects/{p['id']}", json={"next_action": "Kujto për pagesën e dytë"}, headers=H)
    me = _portal_login(codes).get("/api/portal/me")
    assert me.status_code == 200 and "Kujto për pagesën" not in me.text and "next_action" not in me.text
