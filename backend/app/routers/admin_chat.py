"""Admin: the inbox for the site chat. The owner reads every widget conversation and replies."""

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from .. import notify
from .. import site_chat as SC
from ..db import get_db
from ..deps import current_admin, require_csrf_header
from ..models import ChatConversation
from ..util import iso

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_csrf_header), Depends(current_admin)])


def _get(db: Session, chat_id: int) -> ChatConversation:
    conv = db.get(ChatConversation, chat_id)
    if conv is None or conv.channel != "widget":
        raise HTTPException(404, "Chat not found.")
    return conv


def chat_row(conv: ChatConversation) -> dict:
    messages = conv.messages or []
    last = SC.public_view(messages[-1]) if messages else None
    if last:
        last["content"] = last["content"][:140]
    return {
        "id": conv.id,
        "created_at": iso(conv.created_at),
        "updated_at": iso(conv.updated_at),
        "status": conv.status,
        "needs_human": conv.needs_human,
        "ai_paused": conv.ai_paused,
        "owner_unread": conv.owner_unread,
        "contact_name": conv.contact_name,
        "contact_email": conv.contact_email,
        "contact_phone": conv.contact_phone,
        "page": conv.page,
        "lead_id": conv.lead_id,
        "count": len(messages),
        "last": last,
    }


def chat_detail(conv: ChatConversation) -> dict:
    return {**chat_row(conv), "messages": [SC.public_view(m) for m in conv.messages or []]}


@router.get("/chats")
def list_chats(status: str = Query(default="open", pattern="^(open|all)$"), db: Session = Depends(get_db)):
    q = select(ChatConversation).where(ChatConversation.channel == "widget")
    if status == "open":
        q = q.where(ChatConversation.status == "open")
    return {"items": [chat_row(c) for c in db.scalars(q.order_by(ChatConversation.updated_at.desc()).limit(200))]}


@router.get("/chats/{chat_id}")
def get_chat(chat_id: int, db: Session = Depends(get_db)):
    conv = _get(db, chat_id)
    if conv.owner_unread:
        # Reading isn't activity: keep updated_at, so the list order and "last message" time stay true.
        db.execute(
            update(ChatConversation)
            .where(ChatConversation.id == conv.id)
            .values(owner_unread=False, updated_at=ChatConversation.updated_at)
        )
        db.commit()
        db.refresh(conv)
    return chat_detail(conv)


class ReplyIn(BaseModel):
    text: str = Field(min_length=1, max_length=2000)


@router.post("/chats/{chat_id}/reply")
def reply(chat_id: int, body: ReplyIn, db: Session = Depends(get_db)):
    conv = _get(db, chat_id)
    text = body.text.strip()
    if not text:
        raise HTTPException(422, "Write a reply first.")
    SC.lock(db, conv)
    conv.messages = list(conv.messages or []) + [SC.msg("owner", text, "owner")]
    conv.ai_paused = True
    conv.owner_unread = False
    conv.status = "open"
    db.commit()
    emailed = False
    if SC.visitor_gone(conv):
        emailed = notify.chat_visitor(db, conv)
        if emailed:
            conv.visitor_emailed_at = SC.utcnow()
            db.commit()
    return {**chat_detail(conv), "emailed": emailed}


class ChatPatch(BaseModel):
    status: str | None = Field(default=None, pattern="^(open|closed)$")
    ai_paused: bool | None = None


@router.patch("/chats/{chat_id}")
def patch_chat(chat_id: int, body: ChatPatch, db: Session = Depends(get_db)):
    conv = _get(db, chat_id)
    if body.status is not None:
        conv.status = body.status
    if body.ai_paused is not None:
        conv.ai_paused = body.ai_paused
    db.commit()
    return chat_detail(conv)
