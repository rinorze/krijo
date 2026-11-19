"""Scheduled jobs. Vercel Cron calls these with `Authorization: Bearer $CRON_SECRET`."""

import hmac
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from .. import notify
from ..config import get_settings
from ..db import get_db, utcnow
from ..models import Booking, PortalCode, RateHit

router = APIRouter(prefix="/api/cron", tags=["cron"])


def _check(request: Request) -> None:
    secret = get_settings().cron_secret
    if not secret:
        raise HTTPException(503, "CRON_SECRET is not set.")
    given = request.headers.get("authorization", "")
    if not hmac.compare_digest(given, f"Bearer {secret}"):
        raise HTTPException(401, "Unauthorized.")


@router.get("/reminders")
def reminders(request: Request, db: Session = Depends(get_db)):
    _check(request)
    now = utcnow()
    due = db.scalars(
        select(Booking).where(
            Booking.status == "upcoming",
            Booking.reminder_sent_at.is_(None),
            Booking.starts_at > now,
            Booking.starts_at <= now + timedelta(hours=26),
        )
    )
    sent = 0
    for b in due:
        if notify.booking_reminder(db, b):
            b.reminder_sent_at = now
            sent += 1
    # housekeeping
    db.execute(delete(RateHit).where(RateHit.at < now - timedelta(days=1)))
    db.execute(delete(PortalCode).where(PortalCode.expires_at < now - timedelta(days=1)))
    db.commit()
    return {"reminders_sent": sent}
