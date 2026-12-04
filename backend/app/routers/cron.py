"""Scheduled jobs. Vercel Cron calls these with `Authorization: Bearer $CRON_SECRET`."""

import hmac
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from .. import notify, stoplist
from ..config import get_settings
from ..db import get_db, utcnow
from ..models import ChatConversation, Invoice, Lead, PortalCode, RateHit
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
    try:
        return _daily(db)
    except Exception as exc:
        # a failed run leaves a warning in Admin → Security → Automations instead of only a missing line (DASH-027)
        db.rollback()
        audit(db, "system", "cron.failed", f"Daily job stopped with an error: {type(exc).__name__}", level="warn")
        db.commit()
        raise


def _daily(db: Session) -> dict:
    now = utcnow()
    invoice_reminders = 0
    today = now.date()
    overdue = [] if not get_settings().invoices_enabled else db.scalars(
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
    leads = db.execute(
        delete(Lead).where(Lead.client_id.is_(None), Lead.won_at.is_(None), Lead.updated_at < stale)
    ).rowcount
    # the privacy page's promises for outreach: "stop" → gone within 8 days, no answer → gone after 3 months (DASH-022)
    stopped, no_reply = stoplist.delete_due(db, now)
    # one line per run in Admin → Security → Activity log, so a silent or missed run shows (DASH-012)
    audit(
        db,
        "system",
        "cron.run",
        f"Daily job: {invoice_reminders} invoice reminders, {chats} old chats and {leads} old enquiries deleted, "
        f"{stopped} contacts who said stop and {no_reply} unanswered outreach contacts deleted",
    )
    db.commit()
    return {
        "invoice_reminders": invoice_reminders,
        "chats_deleted": chats,
        "leads_deleted": leads,
        "stopped_deleted": stopped,
        "no_reply_deleted": no_reply,
    }
