"""Admin: phones and browsers that get the owner's alerts as push notifications."""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import push
from ..config import get_settings
from ..db import get_db
from ..deps import current_admin, require_csrf_header
from ..models import AdminUser, PushSubscription
from ..util import iso

router = APIRouter(prefix="/api/admin/push", tags=["admin"], dependencies=[Depends(require_csrf_header), Depends(current_admin)])


@router.get("")
def push_status(db: Session = Depends(get_db)):
    subs = db.scalars(select(PushSubscription).order_by(PushSubscription.created_at))
    return {
        "enabled": push.enabled(),
        "public_key": get_settings().vapid_public_key or "",
        "devices": [{"id": s.id, "device": s.device, "endpoint": s.endpoint, "created_at": iso(s.created_at), "last_ok_at": iso(s.last_ok_at)} for s in subs],
    }


class Keys(BaseModel):
    p256dh: str = Field(min_length=10, max_length=200)
    auth: str = Field(min_length=8, max_length=100)


class SubIn(BaseModel):
    endpoint: str = Field(min_length=10, max_length=1000, pattern=r"^https://")
    keys: Keys
    device: str = Field(default="", max_length=120)


@router.post("")
def subscribe(body: SubIn, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    if not push.enabled():
        raise HTTPException(409, "Push is not set up on the server yet (VAPID keys are missing).")
    sub = db.scalar(select(PushSubscription).where(PushSubscription.endpoint == body.endpoint))
    if sub is None:
        sub = PushSubscription(endpoint=body.endpoint, admin_id=admin.id)
        db.add(sub)
    sub.p256dh, sub.auth, sub.device = body.keys.p256dh, body.keys.auth, body.device.strip()
    db.commit()
    return {"ok": True, "id": sub.id}


@router.delete("/{sub_id}")
def unsubscribe(sub_id: int, db: Session = Depends(get_db)):
    sub = db.get(PushSubscription, sub_id)
    if sub:
        db.delete(sub)
        db.commit()
    return {"ok": True}


@router.post("/test")
def test_push(db: Session = Depends(get_db)):
    n = push.send(db, "Krijo Studio", "Njoftimet në telefon funksionojnë.", "/admin", tag="test")
    if not n:
        raise HTTPException(409, "No device got the test. Turn notifications on for this device first.")
    return {"sent": n}
