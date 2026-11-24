"""Scheduled jobs. Vercel Cron calls these with `Authorization: Bearer $CRON_SECRET`."""

import hmac
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from .. import notify
from ..config import get_settings
from ..db import get_db, utcnow
from ..models import Booking, ChatConversation, Invoice, Lead, PortalCode, RateHit
from ..security import audit

router = APIRouter(prefix="/api/cron", tags=["cron"])

# How long personal data is kept. The privacy page (/privatesia) promises these numbers, so change both together.
CHAT_DAYS = 90
LEAD_DAYS = 365

# Unpaid invoices: the first reminder 3 days after the due date, then weekly, stopping 30 days after it.
# After that the owner follows up personally.
INVOICE_GRACE_DAYS = 3
INVOICE_EVERY_DAYS = 7
INVOICE_STOP_DAYS = 30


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
    for b in list(due):
        if notify.booking_reminder(db, b):
            b.reminder_sent_at = now
            db.commit()  # record each send at once, so a failure later in the run can't repeat it tomorrow
            sent += 1
    invoice_reminders = 0
    today = now.date()
    overdue = db.scalars(
        select(Invoice).where(
            Invoice.status == "sent",
            Invoice.due_date <= today - timedelta(days=INVOICE_GRACE_DAYS),
            Invoice.due_date >= today - timedelta(days=INVOICE_STOP_DAYS),
            (Invoice.reminded_at.is_(None)) | (Invoice.reminded_at < now - timedelta(days=INVOICE_EVERY_DAYS) + timedelta(hours=2)),
        )
    )
    for inv in list(overdue):
        if notify.invoice_email(db, inv, reminder=True):
            inv.reminded_at = now
            audit(db, "system", "invoice.remind", f"Automatic reminder for {inv.number}")
            db.commit()
            invoice_reminders += 1
    # housekeeping
    db.execute(delete(RateHit).where(RateHit.at < now - timedelta(days=1)))
    db.execute(delete(PortalCode).where(PortalCode.expires_at < now - timedelta(days=1)))
    # retention: AI chats after 90 days; enquiries that never became a client 12 months after the last change
    chats = db.execute(delete(ChatConversation).where(ChatConversation.updated_at < now - timedelta(days=CHAT_DAYS))).rowcount
    stale = now - timedelta(days=LEAD_DAYS)
    db.execute(
        delete(Booking).where(Booking.client_id.is_(None), Booking.starts_at < stale, Booking.status != "upcoming")
    )
    leads = db.execute(
        delete(Lead).where(Lead.client_id.is_(None), Lead.won_at.is_(None), Lead.updated_at < stale)
    ).rowcount
    db.commit()
    return {"reminders_sent": sent, "invoice_reminders": invoice_reminders, "chats_deleted": chats, "leads_deleted": leads}
