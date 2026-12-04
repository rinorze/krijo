"""Endpoints used by the public website. No login; every write is rate-limited and has a honeypot field."""

import hashlib
import hmac
import logging
import os
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from .. import ai, notify, stoplist
from .. import site_chat as SC
from ..util import first_name
from ..db import get_db, utcnow
from ..models import ChatConversation, ContentEntry, Lead, LeadActivity, Subscriber
from ..config import get_settings
from ..deps import set_cookie
from ..security import ip_hash, new_token, rate_limit, take_slot
from ..site_settings import get_setting

router = APIRouter(prefix="/api/public", tags=["public"])

S = lambda n: Field(default="", max_length=n)  # noqa: E731

COUNTRIES = {"KS", "AL", "MK"}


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
    table = {"Uebsajt": 490, "Dyqan online": 790, "AI chatbot": 390, "Logo dhe brend": 290, "Rrjete sociale": 150, "Google dhe SEO": 80}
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
    if stoplist.listed(db, lead.business):
        lead.activity.append(LeadActivity(text="This business is on the do-not-contact list. They wrote first, so answer this request, but don't start new messages."))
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


# ---------------------------------------------------------------- AI chat


class ChatIn(BaseModel):
    message: str = Field(default="", max_length=1000)
    conversation: str | None = Field(default=None, max_length=100)
    scenario: str = Field(default="krijo", max_length=20)
    channel: str = Field(default="demo", pattern="^(demo|widget)$")  # widget = the site chat bubble
    page: str = S(200)
    quick: str | None = Field(default=None, max_length=20)  # a quick-question id instead of free text
    lang: str = Field(default="sq", pattern="^(sq|en|de)$")  # the site language the visitor is on
    after: int | None = Field(default=None, ge=0)  # how many messages the page already shows


# The site chat's token lives in the page (localStorage). An HttpOnly cookie, derived from the token with a server
# secret, ties the conversation to the browser that started it: a copied token alone can't read or continue the
# chat, nor see the contact details the visitor left (SEC-001). The /ai demo chats hold no contact data and aren't bound.
CHAT_COOKIE = "krijo_chat"
CHAT_MAX = timedelta(days=30)


def _chat_proof(token: str) -> str:
    return hmac.new(get_settings().ip_salt.encode(), f"site-chat:{token}".encode(), hashlib.sha256).hexdigest()[:40]


def _owns_chat(request: Request, token: str) -> bool:
    if os.environ.get("VERCEL") == "1" and get_settings().ip_salt == "krijo-dev-salt":
        # Without a real IP_SALT the cookie could be forged: refuse instead (each message then starts a new chat).
        logging.getLogger("krijo.chat").error("IP_SALT is not set on the live site; site chats can't be resumed")
        return False
    return hmac.compare_digest(request.cookies.get(CHAT_COOKIE, ""), _chat_proof(token))


def _widget_chat(db: Session, token: str, request: Request) -> ChatConversation:
    conv = db.scalar(select(ChatConversation).where(ChatConversation.token == token))
    if conv is None or conv.channel != "widget" or not _owns_chat(request, conv.token):
        raise HTTPException(404, "Kjo bisedë nuk ekziston më.")
    return conv


@router.post("/chat")
def chat(body: ChatIn, request: Request, response: Response, db: Session = Depends(get_db)):
    visitor = ip_hash(request)
    rate_limit(db, f"chat:{visitor}", 30, 3600)
    conv = None
    if body.conversation:
        conv = db.scalar(select(ChatConversation).where(ChatConversation.token == body.conversation))
        if conv is not None and conv.channel == "widget" and not _owns_chat(request, conv.token):
            conv = None  # someone else's site chat: start a new one instead
    if conv is None:
        conv = ChatConversation(token=new_token(), visitor=visitor, messages=[], channel=body.channel, page=body.page.strip())
        db.add(conv)
    else:
        SC.lock(db, conv)
    history = list(conv.messages or [])
    if len(history) >= 40:
        raise HTTPException(429, "Kjo bisedë u bë shumë e gjatë. Rifreskoni faqen për të nisur një të re.")

    settings = get_setting(db, "chat")
    quick = None
    if body.quick:
        if body.quick == SC.PERSON_ID:
            quick = {"id": SC.PERSON_ID, "q": SC.fixed(body.lang, "q"), "a": SC.fixed(body.lang, "person")}
        else:
            quick = next((q for q in settings["quick"] if q["id"] == body.quick), None)
            if quick is None:
                raise HTTPException(422, "Kjo pyetje nuk ekziston më.")
        text = quick["q"]
    else:
        text = body.message.strip()
        if not text:
            raise HTTPException(422, "Shkruani një pyetje.")

    added = [SC.msg("user", text, "user", body.scenario)]
    widget = conv.channel == "widget"
    conv.last_seen_at = utcnow()
    if widget:
        conv.owner_unread = True
    needs_contact = ask_ai = allow_model = False
    answer = ""
    if quick and quick["id"] == SC.PERSON_ID:
        added.append(SC.msg("assistant", quick["a"], "system", body.scenario))
        needs_contact = True
    elif quick:
        added.append(SC.msg("assistant", quick["a"], "quick", body.scenario))
    elif widget and conv.ai_paused:
        pass  # the owner has taken over: save the message, the owner answers
    elif widget and conv.ai_replies >= SC.AI_CAP:
        added.append(SC.msg("assistant", SC.fixed(body.lang, "handoff"), "system", body.scenario))
        needs_contact = True
    else:
        allow_model = (not widget or settings["ai_on"]) and take_slot("chat-site", get_settings().ai_daily_cap, 86400)
        ask_ai = True
    if len(added) > 1:
        answer = added[-1]["content"]
    conv.messages = history + added
    tell_owner = widget and conv.ai_paused and not quick
    db.commit()
    if ask_ai:
        # The question is saved and the row is free, so the owner can read it and reply while the AI writes.
        text = ai.reply(body.scenario, SC.ai_turns(conv.messages, body.scenario), allow_model=allow_model)
        SC.lock(db, conv)
        if not (widget and conv.ai_paused):  # unless the owner took over meanwhile
            answer = text
            conv.messages = list(conv.messages) + [SC.msg("assistant", answer, "ai", body.scenario)]
            conv.ai_replies = (conv.ai_replies or 0) + 1
        db.commit()
    if tell_owner:
        SC.owner_ping(db, conv, "message")
    if widget:
        set_cookie(response, CHAT_COOKIE, _chat_proof(conv.token), CHAT_MAX)
    return {
        "conversation": conv.token,
        "reply": answer,
        "messages": SC.since(conv, len(history), body.after),
        "count": len(conv.messages),
        "needs_contact": needs_contact,
    }


@router.get("/chat/{token}")
def chat_poll(token: str, request: Request, after: int = Query(default=0, ge=0), db: Session = Depends(get_db)):
    """New messages in a site chat, for the open chat panel. The token is the conversation's secret."""
    rate_limit(db, f"chatpoll:{ip_hash(request)}", 900, 3600)
    conv = _widget_chat(db, token[:100], request)
    messages = list(conv.messages or [])
    # Polling isn't activity: record that the visitor is here without moving updated_at (list order, 90-day cleanup).
    db.execute(
        update(ChatConversation)
        .where(ChatConversation.id == conv.id)
        .values(last_seen_at=utcnow(), updated_at=ChatConversation.updated_at)
    )
    db.commit()
    return {"messages": [SC.public_view(m) for m in messages[after:]], "count": len(messages), "status": conv.status}


class ChatContactIn(BaseModel):
    name: str = S(120)
    email: EmailStr | None = None
    phone: str = S(40)
    note: str = S(500)
    hp: str = S(200)
    after: int | None = Field(default=None, ge=0)


@router.post("/chat/{token}/contact")
def chat_contact(token: str, body: ChatContactIn, request: Request, db: Session = Depends(get_db)):
    """The visitor asks for a person: keep their contact, open a lead and tell the owner."""
    conv = _widget_chat(db, token[:100], request)
    if _spam(body.hp):
        return {"ok": True, "messages": [], "count": len(conv.messages or [])}
    rate_limit(db, f"chatcontact:{ip_hash(request)}", 5, 3600)
    name = body.name.strip()
    if not name:
        raise HTTPException(422, "Shkruani emrin tuaj.")
    if not body.email and not body.phone.strip():
        raise HTTPException(422, "Na lini një email ose numër WhatsApp.")
    SC.lock(db, conv)
    conv.contact_name = name
    conv.contact_email = str(body.email or "")
    conv.contact_phone = body.phone.strip()
    conv.needs_human = True
    conv.owner_unread = True
    conv.last_seen_at = utcnow()
    first = first_name(name)
    where = "email" if body.email else "WhatsApp"
    added = SC.msg("assistant", f"Faleminderit, {first}. Ju shkruajmë këtu ose në {where} sapo ta shohim.", "system")
    start = len(conv.messages or [])
    conv.messages = list(conv.messages or []) + [added]
    lead = db.get(Lead, conv.lead_id) if conv.lead_id else None
    if lead is None:
        db.flush()
        lead = Lead(
            kind="contact",
            source="Site chat",
            contact_name=name,
            email=conv.contact_email,
            phone=conv.contact_phone,
            message=SC.transcript(conv),
            details={k: v for k, v in {"chat_id": conv.id, "page": conv.page, "note": body.note.strip()}.items() if v},
        )
        lead.activity.append(LeadActivity(text="Lead created from the site chat"))
        db.add(lead)
        db.flush()
        conv.lead_id = lead.id
    else:
        lead.contact_name, lead.email, lead.phone = name, conv.contact_email, conv.contact_phone
        if body.note.strip():
            lead.details = {**(lead.details or {}), "note": body.note.strip()}
    db.commit()
    SC.owner_ping(db, conv, "contact")
    return {"ok": True, "messages": SC.since(conv, start, body.after), "count": len(conv.messages)}


# ---------------------------------------------------------------- site data


@router.get("/site")
def site(db: Session = Depends(get_db)):
    offer = get_setting(db, "offer")
    biz = get_setting(db, "business")
    money = get_setting(db, "money")
    chat = get_setting(db, "chat")
    return {
        "offer": {"on": offer["on"], "pct": offer["pct"], "total": offer["total"], "left": max(0, offer["total"] - offer["used"])},
        "business": {k: biz.get(k, "") for k in ("name", "nrb", "email", "whatsapp", "viber", "address")},
        "currencies": money["currencies"],
        "fx": money["fx"],
        "chat": {"on": chat["on"], "greeting": chat["greeting"], "quick": [{"id": q["id"], "q": q["q"]} for q in chat["quick"]]},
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

