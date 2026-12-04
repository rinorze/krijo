"""DASH-024: every open lead and running project has a next step (what + when).

Overview lists the ones that are due today or late, and the ones that have had no next step for more than a day.
Stopped contacts are left out: nobody writes to them again.
"""

from datetime import date, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import Lead, Project
from .util import iso

OPEN_LEAD_STAGES = ("new", "contacted", "audit", "proposal")
RUNNING_PROJECTS = ("active", "client_review", "paused")
GRACE = timedelta(hours=24)  # a new lead or project gets a day before it counts as missing a next step


def _item(kind: str, id_: int, name: str, text: str, on: date | None, created: datetime, today: date, now: datetime) -> dict | None:
    if on is not None:
        if on > today:
            return None
        state = "late" if on < today else "today"
    elif created < now - GRACE:
        state = "missing"
    else:
        return None
    return {"kind": kind, "id": id_, "name": name, "text": text, "on": iso(on), "state": state}


def due(db: Session, today: date, now: datetime) -> list[dict]:
    items = []
    for l in db.scalars(select(Lead).where(Lead.stage.in_(OPEN_LEAD_STAGES), Lead.stopped_at.is_(None))):
        name = l.business or l.contact_name or f"Lead #{l.id}"
        items.append(_item("lead", l.id, name, l.next_action, l.next_action_on, l.created_at, today, now))
    for p in db.scalars(select(Project).where(Project.status.in_(RUNNING_PROJECTS))):
        name = f"{p.client.name} · {p.name}" if p.client else p.name
        items.append(_item("project", p.id, name, p.next_action, p.next_action_on, p.created_at, today, now))
    order = {"late": 0, "today": 1, "missing": 2}
    return sorted((i for i in items if i), key=lambda i: (order[i["state"]], i["on"] or "", i["name"].casefold()))
