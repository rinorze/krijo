"""Endpoints used by the public website. No login; every write is rate-limited and has a honeypot field."""

from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import ai, notify
from ..booking import available_slots, is_slot_free, slot_to_utc
from ..db import get_db, utcnow
from ..models import Booking, ChatConversation, ContentEntry, Lead, LeadActivity, Subscriber
from ..config import get_settings
from ..security import ip_hash, new_token, rate_limit, recent_hits, record_hit
from ..site_settings import get_setting

router = APIRouter(prefix="/api/public", tags=["public"])

S = lambda n: Field(default="", max_length=n)  # noqa: E731

COUNTRIES = {"KS", "AL", "MK"}
CHANNELS = {"Video": "video", "Telefon": "phone", "Në zyrë": "office", "video": "video", "phone": "phone", "office": "office"}


def _spam(honeypot: str) -> bool:
    return bool(honeypot.strip())


class LeadIn(BaseModel):
    kind: str = Field(default="contact", pattern="^(contact|audit|estimate)$")
    services: list[str] = Field(default_factory=list, max_length=10)
    budget: str = S(80)
    timeline: str = S(80)
    name: str = S(120)
    business: str = S(160)
    email: EmailStr | None = None
    phone: str = S(40)
    website: str = S(300)
    message: str = S(4000)
    city: str = S(80)
    country: str = S(2)
    contact_pref: str = S(20)
    language: str = S(20)
    estimate: dict | None = None
    answers: dict[str, str] = Field(default_factory=dict, max_length=12)  # step-form answers, question -> choice
    source_page: str = S(80)
    hp: str = S(200)  # honeypot: hidden field, real people leave it empty


def _guess_value(services: list[str], estimate: dict | None) -> int:
    if estimate and isinstance(estimate.get("total_eur"), (int, float)):
        return int(estimate["total_eur"])
    table = {"Uebsajt": 790, "Dyqan online": 1490, "AI chatbot": 590, "Logo dhe brend": 490, "Rrjete sociale": 240, "Google dhe SEO": 120}
    return sum(table.get(s, 0) for s in services)


@router.post("/leads")
def create_lead(body: LeadIn, request: Request, db: Session = Depends(get_db)):
    if _spam(body.hp):
        return {"ok": True}
    rate_limit(db, f"lead:{ip_hash(request)}", 6, 3600)
    if not body.name.strip():
        raise HTTPException(422, "Shkruani emrin tuaj.")
    if not body.email and not body.phone.strip():
        raise HTTPException(422, "Na lini një email ose numër telefoni.")
    if body.kind == "audit" and not (body.website.strip() or body.message.strip()):
        raise HTTPException(422, "Shkruani linkun e faqes ose të profilit tuaj.")

    source = {"audit": "Audit form", "estimate": "Price estimate"}.get(body.kind, "Website form")
    service = ", ".join(body.services)[:120]
    if body.kind == "audit" and not service:
        service = "Free audit"
    if body.kind == "estimate" and body.estimate:
        service = str(body.estimate.get("type", "Website"))[:120]
    lead = Lead(
        kind=body.kind,
        source=source,
        business=body.business.strip(),
        contact_name=body.name.strip(),
        email=str(body.email or ""),
        phone=body.phone.strip(),
        city=body.city.strip(),
        country=body.country.upper() if body.country.upper() in COUNTRIES else "",
        service=service,
        value_eur=_guess_value(body.services, body.estimate),
        budget=body.budget,
        timeline=body.timeline,
        website=body.website.strip(),
        message=body.message.strip(),
        details={
            k: v
            for k, v in {
                "services": body.services,
                "contact_pref": body.contact_pref,
                "language": body.language,
                "estimate": body.estimate,
                "answers": {k.strip()[:60]: v.strip()[:200] for k, v in body.answers.items() if k.strip() and v.strip()},
                "page": body.source_page,
            }.items()
            if v
        },
    )
    lead.activity.append(LeadActivity(text=f"Lead created from {source.lower()}"))
    db.add(lead)
    db.commit()
    notify.new_lead(db, lead)
    return {"ok": True, "id": lead.id}


class SubscribeIn(BaseModel):
    email: EmailStr
    source: str = S(40)
    hp: str = S(200)


@router.post("/newsletter")
def subscribe(body: SubscribeIn, request: Request, db: Session = Depends(get_db)):
    if _spam(body.hp):
        return {"ok": True}
    rate_limit(db, f"news:{ip_hash(request)}", 5, 3600)
    email = str(body.email).lower()
    sub = db.scalar(select(Subscriber).where(Subscriber.email == email))
    if sub is None:
        db.add(Subscriber(email=email, source=body.source or "footer", token=new_token()))
    elif sub.unsubscribed_at:
        sub.unsubscribed_at = None
    db.commit()
    return {"ok": True}


@router.get("/newsletter/unsubscribe")
def unsubscribe(token: str = Query(max_length=100), db: Session = Depends(get_db)):
    sub = db.scalar(select(Subscriber).where(Subscriber.token == token))
    if sub and not sub.unsubscribed_at:
        sub.unsubscribed_at = utcnow()
        db.commit()
    return {"ok": True}


# ---------------------------------------------------------------- booking


def _booking_cfg(db: Session) -> dict:
    """Booking settings, or 404 while public booking is off (the studio works by chat only)."""
    cfg = get_setting(db, "booking")
    if not cfg.get("public"):
        raise HTTPException(404, "Nuk ka rezervime. Na shkruani në WhatsApp, Viber ose email.")
    return cfg


@router.get("/booking/slots")
def booking_slots(start: date | None = None, days: int = Query(default=14, ge=1, le=42), db: Session = Depends(get_db)):
    cfg = _booking_cfg(db)
    return {"length_min": cfg["length_min"], "timezone": get_setting(db, "money")["timezone"], "days": available_slots(db, start, days)}


class BookingIn(BaseModel):
    day: date
    time: str = Field(pattern=r"^\d{2}:\d{2}$")
    channel: str = Field(default="video", max_length=20)
    name: str = Field(min_length=1, max_length=120)
    business: str = S(160)
    email: EmailStr
    phone: str = S(40)
    notes: str = S(2000)
    source: str = Field(default="website", pattern="^(website|ai)$")
    hp: str = S(200)


@router.post("/bookings")
def create_booking(body: BookingIn, request: Request, db: Session = Depends(get_db)):
    _booking_cfg(db)
    if _spam(body.hp):
        return {"ok": True}
    rate_limit(db, f"book:{ip_hash(request)}", 4, 3600)
    channel = CHANNELS.get(body.channel)
    if channel is None:
        raise HTTPException(422, "Zgjidhni si doni të flasim.")
    if not is_slot_free(db, body.day, body.time):
        raise HTTPException(409, "Kjo orë sapo u zu. Zgjidhni një orë tjetër.")
    start, end = slot_to_utc(db, body.day, body.time)
    lead = Lead(
        kind="booking",
        source="Booking",
        business=body.business.strip(),
        contact_name=body.name.strip(),
        email=str(body.email),
        phone=body.phone.strip(),
        service="Intro call",
        message=body.notes.strip(),
        stage="contacted",
    )
    lead.activity.append(LeadActivity(text="Booked an intro call from the website"))
    db.add(lead)
    db.flush()
    b = Booking(
        starts_at=start,
        ends_at=end,
        title="Intro call",
        business=body.business.strip(),
        contact_name=body.name.strip(),
        email=str(body.email),
        phone=body.phone.strip(),
        channel=channel,
        source=body.source,
        notes=body.notes.strip(),
        lead_id=lead.id,
        meeting_url=get_setting(db, "booking").get("meeting_url", "") if channel == "video" else "",
    )
    db.add(b)
    db.commit()
    notify.booking_confirmed(db, b)
    return {"ok": True, "id": b.id, "starts_at": start.isoformat(), "label": notify.sq_datetime(db, start)}


# ---------------------------------------------------------------- AI chat


class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    conversation: str | None = Field(default=None, max_length=100)
    scenario: str = Field(default="krijo", max_length=20)


@router.post("/chat")
def chat(body: ChatIn, request: Request, db: Session = Depends(get_db)):
    visitor = ip_hash(request)
    rate_limit(db, f"chat:{visitor}", 30, 3600)
    conv = None
    if body.conversation:
        conv = db.scalar(select(ChatConversation).where(ChatConversation.token == body.conversation))
    if conv is None:
        conv = ChatConversation(token=new_token(), visitor=visitor, messages=[])
        db.add(conv)
    history = list(conv.messages or [])
    if len(history) >= 40:
        raise HTTPException(429, "Kjo bisedë u bë shumë e gjatë. Rifreskoni faqen për të nisur një të re.")
    history.append({"role": "user", "content": body.message.strip(), "scenario": body.scenario})
    allow_model = recent_hits(db, "chat-site", 86400) < get_settings().ai_daily_cap
    record_hit(db, "chat-site")
    answer = ai.reply(
        body.scenario,
        [{"role": m["role"], "content": m["content"]} for m in history if m.get("scenario", "krijo") == body.scenario],
        allow_model=allow_model,
    )
    history.append({"role": "assistant", "content": answer, "scenario": body.scenario})
    conv.messages = history
    db.commit()
    return {"conversation": conv.token, "reply": answer}


# ---------------------------------------------------------------- site data


@router.get("/site")
def site(db: Session = Depends(get_db)):
    offer = get_setting(db, "offer")
    biz = get_setting(db, "business")
    money = get_setting(db, "money")
    return {
        "offer": {"on": offer["on"], "pct": offer["pct"], "total": offer["total"], "left": max(0, offer["total"] - offer["used"])},
        "business": {k: biz.get(k, "") for k in ("name", "nrb", "email", "whatsapp", "viber", "address")},
        "currencies": money["currencies"],
        "fx": money["fx"],
    }


@router.get("/content")
def content(lang: str = Query(default="sq", max_length=5), db: Session = Depends(get_db)):
    """Published text for every page: {page: {field: value}} for one language."""
    out: dict[str, dict[str, str]] = {}
    for e in db.scalars(select(ContentEntry).where(ContentEntry.lang == lang, ContentEntry.published != "")):
        out.setdefault(e.page, {})[e.field] = e.published
    return out


@router.get("/health")
def health(db: Session = Depends(get_db)):
    db.execute(select(1))
    return {"ok": True}

