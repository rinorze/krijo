"""The do-not-contact list (DASH-022). /privatesia promises:

- "stop", "jo" or "mos na shkruani" in any channel: we stop at once, delete the contact within 8 days and keep only
  the business name, so we never write to them again;
- businesses we wrote to first and that never answered are deleted 3 months after the last message.

The app itself never sends marketing. The list guards the admin: a business on it can't be added as an outreach
lead, and a lead from it is marked so nobody writes to it first. If such a business writes to us, we may answer.
"""

import re
import unicodedata
from datetime import timedelta
from typing import cast

from sqlalchemy import CursorResult, and_, delete, select
from sqlalchemy.orm import Session

from .models import DoNotContact, Lead

STOP_DELETE_DAYS = 7  # the daily job runs once a day, so a contact is gone within the promised 8 days
NO_REPLY_DAYS = 90  # "3 muaj pas mesazhit të fundit"
NO_REPLY_STAGES = ("new", "contacted")  # an answer moves the lead on; these stages mean nobody answered yet


def key(business: str) -> str:
    """Fold a business name for matching: "Kafe  Vita." and "kafe vita" are the same business."""
    s = unicodedata.normalize("NFKC", business).casefold()
    s = re.sub(r"[^\w]+", " ", s)
    return " ".join(s.split())[:160]


def keys(db: Session) -> set[str]:
    return set(db.scalars(select(DoNotContact.key)))


def listed(db: Session, business: str) -> bool:
    k = key(business)
    return bool(k) and db.scalar(select(DoNotContact.id).where(DoNotContact.key == k)) is not None


def add(db: Session, business: str) -> bool:
    """Put a business on the list. False when there is no business name to keep or it is already there."""
    k = key(business)
    if not k or listed(db, business):
        return False
    db.add(DoNotContact(business=business.strip()[:160], key=k))
    return True


def delete_due(db: Session, now) -> tuple[int, int]:
    """Delete leads the privacy page says must go. Returns (stopped, no_reply) counts. Clients are never touched."""
    stopped = cast(CursorResult, db.execute(
        delete(Lead).where(Lead.stopped_at.is_not(None), Lead.stopped_at < now - timedelta(days=STOP_DELETE_DAYS), Lead.client_id.is_(None))
    )).rowcount
    no_reply = cast(CursorResult, db.execute(
        delete(Lead).where(
            and_(
                Lead.outreach.is_(True),
                Lead.client_id.is_(None),
                Lead.won_at.is_(None),
                Lead.stage.in_(NO_REPLY_STAGES),
                Lead.updated_at < now - timedelta(days=NO_REPLY_DAYS),
            )
        )
    )).rowcount
    return stopped, no_reply
