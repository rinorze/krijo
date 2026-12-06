"""DASH-030: the plan's KPIs (docs/sdlc/04-strategy.md §6.4), counted from the records in the app. No estimates:
a number the app has no records for (Instagram, Lighthouse, complaints, case studies) is not shown here.

"Enquiries" are leads that wrote first (not outreach). An enquiry "got an offer" when it was moved to the Proposal
stage (the lead's activity shows when) or was added straight into it. "Won" is a lead converted to a client or moved
to Won; the deposit itself is not recorded in the app yet, so it is not claimed.
"""

from datetime import date, datetime, timedelta
from statistics import median

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from .models import Client, Lead, Project
from .util import local_tz, mrr_on

# The 90-day targets from 04-strategy.md §6.4 (to 28 Feb 2027). Planning numbers, not forecasts.
TARGETS_90 = {
    "clients": 3,
    "won_eur": 1500,
    "mrr": 250,
    "enquiries_30": 8,
    "enquiry_to_offer": 50,
    "offer_to_won": 40,
    "median_days_to_offer": 3,
    "on_time": 100,
}
WINDOW_DAYS = 90


def _offer_at(lead: Lead) -> datetime | None:
    for a in sorted(lead.activity, key=lambda a: a.at):
        if a.text.endswith(" to Proposal"):
            return a.at
    if lead.stage == "proposal" and not any(a.text.startswith("Moved from ") for a in lead.activity):
        return lead.created_at  # added straight into Proposal
    return None


def _pct(part: int, whole: int) -> int | None:
    return round(100 * part / whole) if whole else None


def compute(db: Session, today: date, now: datetime) -> dict:
    since = now - timedelta(days=WINDOW_DAYS)
    leads = list(db.scalars(select(Lead).where(Lead.outreach.is_(False), Lead.created_at >= since).options(selectinload(Lead.activity))))
    offered = [(l, at) for l in leads if (at := _offer_at(l))]
    won = [l for l, _ in offered if l.won_at or l.stage == "won"]
    days = [max(0.0, (at - l.created_at).total_seconds() / 86400) for l, at in offered]
    tz = local_tz(db)
    done = list(
        db.scalars(select(Project).where(Project.status == "done", Project.done_at >= since, Project.due_date.is_not(None)))
    )
    on_time = [p for p in done if p.done_at and p.due_date and p.done_at.astimezone(tz).date() <= p.due_date]
    won_eur = db.scalar(select(func.coalesce(func.sum(Lead.value_eur), 0)).where(Lead.won_at >= since)) or 0
    return {
        "window_days": WINDOW_DAYS,
        "targets": TARGETS_90,
        "clients": db.scalar(select(func.count()).select_from(Client).where(Client.status != "past")) or 0,
        "won_eur": won_eur,
        "mrr": mrr_on(db, today),
        "enquiries_30": sum(1 for l in leads if l.created_at >= now - timedelta(days=30)),
        "enquiries": len(leads),
        "offers": len(offered),
        "won": len(won),
        "enquiry_to_offer": _pct(len(offered), len(leads)),
        "offer_to_won": _pct(len(won), len(offered)),
        "median_days_to_offer": round(median(days), 1) if days else None,
        "projects_done": len(done),
        "projects_on_time": len(on_time),
        "on_time": _pct(len(on_time), len(done)),
    }
