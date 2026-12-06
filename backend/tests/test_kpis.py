"""DASH-030: the KPI panel counts from records only and carries the 04-strategy §6.4 targets."""

from datetime import timedelta
from pathlib import Path

from app import kpis
from app.db import utcnow
from app.models import Lead, Project
from tests.conftest import H
from tests.test_portal import _setup_client

STRATEGY = (Path(__file__).resolve().parents[2] / "docs" / "sdlc" / "04-strategy.md").read_text("utf-8")


def _lead(admin, **kw):
    r = admin.post("/api/admin/leads", json={"business": "B", **kw}, headers=H)
    assert r.status_code == 200, r.text
    return r.json()


def test_empty_admin_shows_dashes_not_zeros(admin):
    k = admin.get("/api/admin/kpis").json()
    assert k["enquiries"] == 0 and k["enquiry_to_offer"] is None and k["offer_to_won"] is None
    assert k["median_days_to_offer"] is None and k["on_time"] is None


def test_counts_come_from_leads_and_projects(admin, db):
    a = _lead(admin, business="A")  # moved to proposal two days after it came in, then won
    b = _lead(admin, business="B")  # moved to proposal, still open
    _lead(admin, business="C")  # no offer yet
    _lead(admin, business="D", stage="proposal")  # added straight into Proposal
    _lead(admin, business="Cold", outreach=True, stage="proposal")  # we wrote first: not an enquiry
    for x in (a, b):
        admin.patch(f"/api/admin/leads/{x['id']}", json={"stage": "proposal"}, headers=H)
    db.expire_all()
    la = db.get(Lead, a["id"])
    la.created_at = utcnow() - timedelta(days=2)
    db.commit()
    admin.post(f"/api/admin/leads/{a['id']}/convert", json={"new": True}, headers=H)
    old = _lead(admin, business="Old")
    db.get(Lead, old["id"]).created_at = utcnow() - timedelta(days=95)
    db.commit()

    _, p1 = _setup_client(admin, name="One", email="one@example.com")
    _, p2 = _setup_client(admin, name="Two", email="two@example.com")
    today = utcnow().date()
    admin.patch(f"/api/admin/projects/{p1['id']}", json={"due_date": (today + timedelta(days=5)).isoformat(), "status": "done"}, headers=H)
    admin.patch(f"/api/admin/projects/{p2['id']}", json={"due_date": (today - timedelta(days=3)).isoformat(), "status": "done"}, headers=H)

    k = admin.get("/api/admin/kpis").json()
    assert (k["enquiries"], k["offers"], k["won"]) == (4, 3, 1)
    assert k["enquiry_to_offer"] == 75 and k["offer_to_won"] == 33
    assert 0 <= k["median_days_to_offer"] <= 2.1
    assert (k["projects_done"], k["projects_on_time"], k["on_time"]) == (2, 1, 50)
    assert k["enquiries_30"] == 4


def test_targets_match_the_strategy():
    t = kpis.TARGETS_90
    for row in (
        f"| Paying clients | {t['clients']} |",
        f"| Revenue (one-off) | €{t['won_eur']:,} |",
        f"| MRR (AI + care) | €{t['mrr']} |",
        f"| Enquiries / month | {t['enquiries_30']} |",
        f"| Enquiry → offer | {t['enquiry_to_offer']}% |",
        f"| Offer → deposit | {t['offer_to_won']}% |",
        f"| Median days questionnaire → offer | ≤ {t['median_days_to_offer']} working days |",
        f"| Projects delivered on stated date | {t['on_time']}% |",
    ):
        assert row in STRATEGY, row
