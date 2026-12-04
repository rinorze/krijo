"""DASH-021 (part): the same person twice. A lead shows other leads and clients with the same email or phone, and
two leads can be merged into one. Clients are never merged here.

Phones match on their last 8 digits, so "+383 45 964 715", "045964715" and "0038345964715" are the same number.
"""

import re

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .models import Client, Lead

PHONE_DIGITS = 8


def phone_key(phone: str) -> str:
    d = re.sub(r"\D", "", phone or "")
    return d[-PHONE_DIGITS:] if len(d) >= PHONE_DIGITS else ""


def email_key(email: str) -> str:
    return (email or "").strip().lower()


def find(db: Session, lead: Lead) -> dict:
    e, p = email_key(lead.email), phone_key(lead.phone)
    if not e and not p:
        return {"leads": [], "clients": []}
    leads = []
    for l in db.scalars(select(Lead).where(Lead.id != lead.id, (func.lower(func.trim(Lead.email)) == e) | (Lead.phone != "")).order_by(Lead.id)):
        if (e and email_key(l.email) == e) or (p and phone_key(l.phone) == p):
            leads.append({"id": l.id, "name": l.business or l.contact_name or f"Lead #{l.id}", "stage": l.stage, "client_id": l.client_id})
    clients = []
    for c in db.scalars(select(Client).where((func.lower(func.trim(Client.email)) == e) | (Client.phone != "")).order_by(Client.id)):
        if c.id == lead.client_id:
            continue
        if (e and email_key(c.email) == e) or (p and phone_key(c.phone) == p):
            clients.append({"id": c.id, "name": c.name})
    return {"leads": leads, "clients": clients}
