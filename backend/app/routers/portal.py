"""The client portal. Clients sign in with a one-time code sent to their email."""

from datetime import timedelta

from fastapi import APIRouter, Depends, File, HTTPException, Request, Response, UploadFile
from fastapi.responses import Response as RawResponse
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from .. import notify, storage
from ..config import get_settings
from ..db import get_db, utcnow
from ..deps import PORTAL_COOKIE, PORTAL_MAX, _aware, clear_cookie, current_client_user, require_csrf_header, set_cookie
from ..models import Approval, ClientActivity, ClientUser, FileItem, Invoice, Message, PortalCode, PortalSession, Project
from ..security import audit, client_ip, hash_code, hash_token, ip_hash, new_numeric_code, new_token, rate_limit
from ..views import approval_view, file_view, invoice_view, message_view, portal_view

router = APIRouter(prefix="/api/portal", tags=["portal"], dependencies=[Depends(require_csrf_header)])

CODE_TTL = timedelta(minutes=10)
MAX_CODE_ATTEMPTS = 5
FILE_BASE = "/api/portal"


def _who(user: ClientUser) -> str:
    """The name shown on messages, files and approvals: the user's name, else the contact's when it is their email."""
    if user.name:
        return user.name
    c = user.client
    if c.contact_name and user.email.lower() == (c.email or "").lower():
        return c.contact_name
    return user.email


class RequestCodeIn(BaseModel):
    email: EmailStr


@router.post("/auth/request")
def request_code(body: RequestCodeIn, request: Request, db: Session = Depends(get_db)):
    email = str(body.email).lower()
    settings = get_settings()
    if settings.is_production and not settings.resend_api_key:
        raise HTTPException(503, "Hyrja në portal nuk punon tani. Na shkruani te info@krijo.studio.")
    rate_limit(db, f"pcode:{ip_hash(request)}", 8, 3600)
    rate_limit(db, f"pcode-mail:{email}", 4, 3600)
    user = db.scalar(select(ClientUser).where(ClientUser.email == email))
    # Same answer whether or not the email exists, so the form can't be used to discover clients.
    if user and user.client.portal_enabled:
        db.execute(update(PortalCode).where(PortalCode.email == email, PortalCode.used_at.is_(None)).values(used_at=utcnow()))
        code = new_numeric_code()
        db.add(PortalCode(email=email, code_hash=hash_code(email, code), expires_at=utcnow() + CODE_TTL))
        db.commit()
        notify.portal_code(email, code)
    return {"ok": True}


class VerifyIn(BaseModel):
    email: EmailStr
    code: str = Field(min_length=6, max_length=6, pattern=r"^\d{6}$")


@router.post("/auth/verify")
def verify_code(body: VerifyIn, request: Request, response: Response, db: Session = Depends(get_db)):
    email = str(body.email).lower()
    rate_limit(db, f"pverify:{ip_hash(request)}", 20, 3600)
    row = db.scalar(
        select(PortalCode).where(PortalCode.email == email, PortalCode.used_at.is_(None)).order_by(PortalCode.created_at.desc())
    )
    bad = HTTPException(401, "Kodi nuk është i saktë ose ka skaduar. Kërkoni një kod të ri.")
    if row is None or _aware(row.expires_at) <= utcnow() or row.attempts >= MAX_CODE_ATTEMPTS:
        raise bad
    if row.code_hash != hash_code(email, body.code):
        # Count the miss in the database itself, so parallel guesses can't all read the same old count (SEC-002).
        db.execute(update(PortalCode).where(PortalCode.id == row.id).values(attempts=PortalCode.attempts + 1))
        db.commit()
        raise bad
    user = db.scalar(select(ClientUser).where(ClientUser.email == email))
    if user is None or not user.client.portal_enabled:
        raise bad
    # Claim the code: only one request can set used_at, so one code opens one session at most.
    claimed = db.execute(
        update(PortalCode)
        .where(PortalCode.id == row.id, PortalCode.used_at.is_(None), PortalCode.attempts < MAX_CODE_ATTEMPTS)
        .values(used_at=utcnow())
    )
    if claimed.rowcount != 1:
        db.rollback()
        raise bad
    token = new_token()
    db.add(PortalSession(token_hash=hash_token(token), client_user_id=user.id, expires_at=utcnow() + PORTAL_MAX))
    user.last_login_at = user.last_seen_at = utcnow()
    db.add(ClientActivity(client_id=user.client_id, text=f"{_who(user)} signed in to the portal"))
    audit(db, f"client:{user.id}", "portal.login", f"{user.email} signed in", ip=client_ip(request))
    db.commit()
    set_cookie(response, PORTAL_COOKIE, token, PORTAL_MAX)
    return {"ok": True}


@router.post("/auth/logout")
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get(PORTAL_COOKIE)
    if token:
        sess = db.scalar(select(PortalSession).where(PortalSession.token_hash == hash_token(token)))
        if sess and not sess.revoked_at:
            sess.revoked_at = utcnow()
            db.commit()
    clear_cookie(response, PORTAL_COOKIE)
    return {"ok": True}


@router.get("/me")
def me(user: ClientUser = Depends(current_client_user), db: Session = Depends(get_db)):
    data = portal_view(db, user.client, file_base=FILE_BASE)
    data["user"] = {"name": user.name, "email": user.email}
    # mark studio messages as read
    db.execute(update(Message).where(Message.client_id == user.client_id, Message.sender == "studio", Message.read_at.is_(None)).values(read_at=utcnow()))
    db.commit()
    return data


class DecisionIn(BaseModel):
    decision: str = Field(pattern="^(approved|changes)$")
    comment: str = Field(default="", max_length=2000)


@router.post("/approvals/{approval_id}")
def decide(approval_id: int, body: DecisionIn, user: ClientUser = Depends(current_client_user), db: Session = Depends(get_db)):
    a = db.get(Approval, approval_id)
    if a is None or a.project.client_id != user.client_id or not user.client.portal_approvals:
        raise HTTPException(404, "Not found.")
    if a.status != "pending":
        raise HTTPException(409, "Ky miratim është vendosur tashmë.")
    if body.decision == "changes" and not body.comment.strip():
        raise HTTPException(422, "Shkruani shkurt çfarë doni të ndryshojmë.")
    a.status = body.decision
    a.comment = body.comment.strip()
    a.decided_at = utcnow()
    a.decided_by = _who(user)
    verb = "approved" if body.decision == "approved" else "asked for changes on"
    db.add(ClientActivity(client_id=user.client_id, text=f"{a.decided_by} {verb} “{a.title}”"))
    db.commit()
    notify.owner(
        db,
        "approval",
        f"{user.client.name}: {'miratoi' if body.decision == 'approved' else 'kërkoi ndryshime për'} “{a.title}”",
        "Përgjigje për miratimin",
        notify.E.rows([("Klienti", user.client.name), ("Miratimi", a.title), ("Vendimi", "Miratuar" if body.decision == "approved" else "Ndryshime"), ("Komenti", a.comment)]),
        "/admin/portal",
    )
    return approval_view(a)


class MessageIn(BaseModel):
    body: str = Field(min_length=1, max_length=4000)


@router.post("/messages")
def send_message(body: MessageIn, user: ClientUser = Depends(current_client_user), db: Session = Depends(get_db)):
    rate_limit(db, f"pmsg:{user.id}", 30, 3600)
    m = Message(client_id=user.client_id, sender="client", author_name=_who(user), body=body.body.strip())
    db.add(m)
    db.commit()
    notify.owner(db, "message", f"Mesazh nga {user.client.name}", "Mesazh i ri në portal", notify.E.p(m.body[:1500]), "/admin/portal")
    return message_view(m)


@router.post("/files")
async def upload(file: UploadFile = File(...), user: ClientUser = Depends(current_client_user), db: Session = Depends(get_db)):
    if not user.client.portal_allow_uploads:
        raise HTTPException(403, "Ngarkimi i skedarëve është i çaktivizuar.")
    rate_limit(db, f"pupload:{user.id}", 60, 3600)
    mb = get_settings().max_upload_mb
    try:
        data, ctype = await storage.read_upload(file, mb * 1024 * 1024)
    except storage.UploadRejected as e:
        if e.kind == "size":
            raise HTTPException(413, f"Skedari është mbi {mb} MB. Për skedarë më të mëdhenj na dërgoni një link.") from None
        raise HTTPException(415, "Ky lloj skedari nuk lejohet. Përdorni PDF, foto, Word, Excel ose ZIP.") from None
    kind, key = storage.save(user.client_id, file.filename or "skedar", data, ctype)
    project = db.scalar(select(Project).where(Project.client_id == user.client_id, Project.status != "done").order_by(Project.created_at.desc()))
    f = FileItem(
        client_id=user.client_id,
        project_id=project.id if project else None,
        name=storage.safe_name(file.filename or "skedar"),
        size=len(data),
        content_type=ctype,
        storage=kind,
        storage_key=key,
        uploaded_by="client",
        uploader_name=_who(user),
    )
    db.add(f)
    db.add(ClientActivity(client_id=user.client_id, text=f"{f.uploader_name} uploaded {f.name}"))
    db.commit()
    return file_view(f, FILE_BASE)


@router.get("/files/{file_id}")
def download(file_id: int, user: ClientUser = Depends(current_client_user), db: Session = Depends(get_db)):
    f = db.get(FileItem, file_id)
    if f is None or f.client_id != user.client_id:
        raise HTTPException(404, "Not found.")
    data = storage.load(f.storage, f.storage_key)
    return RawResponse(
        data,
        media_type=f.content_type,
        headers={"Content-Disposition": storage.content_disposition(f.name), "X-Content-Type-Options": "nosniff"},
    )


@router.get("/invoices/{invoice_id}")
def invoice(invoice_id: int, user: ClientUser = Depends(current_client_user), db: Session = Depends(get_db)):
    inv = db.get(Invoice, invoice_id)
    if inv is None or inv.client_id != user.client_id or inv.status not in ("sent", "paid") or not user.client.portal_show_invoices:
        raise HTTPException(404, "Not found.")
    from ..site_settings import get_setting

    return {"invoice": invoice_view(db, inv), "business": get_setting(db, "business"), "client": {"name": inv.client.name, "city": inv.client.city, "country": inv.client.country, "contact_name": inv.client.contact_name}}
