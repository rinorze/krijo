"""The site chat: message format, the limits on AI replies, and the owner's alerts.

A conversation's messages are a JSON list of {role, content, source, scenario, at}:
role is user | assistant | owner; source is user | quick | ai | system | owner.
Older messages (from before the inbox) only have role, content and scenario.
"""

from datetime import timedelta

from sqlalchemy.orm import Session

from .db import utcnow
from .models import ChatConversation

AI_CAP = 6  # AI replies per conversation; after that the visitor is offered a person
OWNER_EMAIL_EVERY = timedelta(minutes=10)
GONE_AFTER = timedelta(minutes=2)  # a visitor who hasn't polled for this long gets owner replies by email

PERSON_ID = "person"
PERSON_Q = "Dua të flas me një person"
PERSON = "Na lini emrin dhe një email ose numër WhatsApp, dhe ju shkruajmë këtu sapo ta shohim."
HANDOFF = "Për më shumë, ju lidhim me një person. Zgjidhni 'Dua të flas me një person' ose vazhdoni në WhatsApp."

# The English and German site send lang; the chat's fixed lines follow it. The AI already answers in the visitor's language.
FIXED = {
    "en": {
        "q": "I'd like to talk to a person",
        "person": "Leave your name and an email or WhatsApp number, and we'll write to you here as soon as we see it.",
        "handoff": "For more, we'll connect you with a person. Choose 'I'd like to talk to a person' or continue on WhatsApp.",
    },
    "de": {
        "q": "Ich möchte mit einem Menschen sprechen",
        "person": "Hinterlassen Sie Ihren Namen und eine E-Mail oder WhatsApp-Nummer, dann schreiben wir Ihnen hier, sobald wir es sehen.",
        "handoff": "Für mehr verbinden wir Sie mit einem Menschen. Wählen Sie 'Ich möchte mit einem Menschen sprechen' oder schreiben Sie uns auf WhatsApp.",
    },
}


def fixed(lang: str, key: str) -> str:
    """One of the chat's fixed lines (q, person, handoff) in the visitor's language."""
    if lang in FIXED:
        return FIXED[lang][key]
    return {"q": PERSON_Q, "person": PERSON, "handoff": HANDOFF}[key]

_DEFAULT_SOURCE = {"assistant": "ai", "user": "user", "owner": "owner"}


def msg(role: str, content: str, source: str, scenario: str = "krijo") -> dict:
    return {"role": role, "content": content, "source": source, "scenario": scenario, "at": utcnow().isoformat()}


def lock(db: Session, conv: ChatConversation) -> None:
    """Reload this chat and hold its row until commit. Messages are one JSON list, so call this before adding to it:
    two people writing at once would otherwise overwrite each other. Never hold it while the AI answers."""
    db.refresh(conv, with_for_update=True)


def since(conv: ChatConversation, start: int, after: int | None) -> list[dict]:
    """The messages to send back: from `start`, or earlier if the visitor's page has only shown `after` of them."""
    return [public_view(m) for m in conv.messages[start if after is None else min(start, after) :]]


def public_view(m: dict) -> dict:
    role = m.get("role", "user")
    return {"role": role, "content": m.get("content", ""), "source": m.get("source") or _DEFAULT_SOURCE.get(role, "ai"), "at": m.get("at", "")}


def ai_turns(history: list[dict], scenario: str) -> list[dict]:
    """The turns the model sees: this scenario only, with the owner's messages as the assistant's."""
    out = []
    for m in history:
        if m.get("scenario", "krijo") != scenario or m.get("source") == "system":
            continue
        out.append({"role": "user" if m.get("role") == "user" else "assistant", "content": m.get("content", "")})
    return out


def transcript(conv: ChatConversation, limit: int = 20) -> str:
    who = {"user": "Vizitori", "assistant": "Asistenti", "owner": "Krijo Studio"}
    lines = [f"{who.get(m.get('role'), 'Asistenti')}: {m.get('content', '')}" for m in (conv.messages or [])[-limit:]]
    return "\n".join(lines)[:3500]


def visitor_gone(conv: ChatConversation) -> bool:
    return conv.last_seen_at is None or utcnow() - conv.last_seen_at > GONE_AFTER


def owner_ping(db: Session, conv: ChatConversation, why: str) -> None:
    """Email the owner about this chat, at most once every 10 minutes per conversation."""
    from . import notify  # notify imports emails/settings; keep this module light to import

    if conv.owner_emailed_at and utcnow() - conv.owner_emailed_at < OWNER_EMAIL_EVERY:
        return
    conv.owner_emailed_at = utcnow()
    db.commit()
    notify.chat_owner(db, conv, why)
