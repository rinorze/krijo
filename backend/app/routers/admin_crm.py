"""Admin: overview, leads, clients, subscriptions and the owner's to-do list."""

from datetime import date, datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import func, or_, select, update
from sqlalchemy.orm import Session

from .. import duplicates, kpis, next_steps, notify, stoplist
from ..db import get_db, utcnow
from ..deps import current_admin, require_csrf_header
from ..models import (
    AdminUser,
    Booking,
    ChatConversation,
    Client,
    ClientActivity,
    ClientUser,
    DoNotContact,
    Invoice,
    Job,
    Lead,
    LeadActivity,
    PortalCode,
    PortalSession,
    Project,
    Proposal,
    Subscription,
    Task,
)
from ..security import audit, client_ip
from ..site_settings import get_setting
from ..util import iso, local_tz, mrr_on, slugify, today_local, unique_slug
from ..views import client_view, invoice_view, lead_detail, lead_view, project_view

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_csrf_header), Depends(current_admin)])

STAGES = ["new", "contacted", "audit", "proposal", "won", "lost"]
STAGE_NAMES = {"new": "New", "contacted": "Contacted", "audit": "Audit sent", "proposal": "Proposal", "won": "Won", "lost": "Lost"}


def _actor(admin: AdminUser) -> str:
    return f"admin:{admin.id}"


def _month_start(d: date, back: int = 0) -> date:
    y, m = d.year, d.month - back
    while m <= 0:
        m += 12
        y -= 1
    return date(y, m, 1)


# ---------------------------------------------------------------- overview


@router.get("/overview")
def overview(db: Session = Depends(get_db)):
    today = today_local(db)
    tz = local_tz(db)
    now = utcnow()
    week_ago, two_weeks = now - timedelta(days=7), now - timedelta(days=14)
    new_week = db.scalar(select(func.count()).select_from(Lead).where(Lead.created_at >= week_ago)) or 0
    new_prev = db.scalar(select(func.count()).select_from(Lead).where(Lead.created_at >= two_weeks, Lead.created_at < week_ago)) or 0
    open_leads = list(db.scalars(select(Lead).where(Lead.stage.in_(["new", "contacted", "audit", "proposal"]))))
    month_start_utc = datetime.combine(today.replace(day=1), datetime.min.time(), tz).astimezone(timezone.utc)
    won_month = db.scalar(select(func.coalesce(func.sum(Lead.value_eur), 0)).where(Lead.stage == "won", Lead.won_at >= month_start_utc)) or 0
    active_projects = list(db.scalars(select(Project).where(Project.status.in_(["active", "client_review"]))))
    fx = get_setting(db, "money")["fx"]
    unpaid = [invoice_view(db, i, today, fx) for i in db.scalars(select(Invoice).where(Invoice.status == "sent"))]
    overdue = [i for i in unpaid if i["status"] == "overdue"]
    mrr_now = mrr_on(db, today)
    prev_month_end = today.replace(day=1) - timedelta(days=1)
    mrr_prev = mrr_on(db, prev_month_end)

    bars = []
    for back in range(5, -1, -1):
        start = _month_start(today, back)
        end = (_month_start(today, back - 1) - timedelta(days=1)) if back else today
        bars.append({"month": start.isoformat(), "value": mrr_on(db, end)})

    stage_counts = {s: 0 for s in STAGES}
    for s, c in db.execute(select(Lead.stage, func.count()).group_by(Lead.stage)):
        stage_counts[s] = c
    recent = [lead_view(l) for l in db.scalars(select(Lead).order_by(Lead.created_at.desc()).limit(5))]
    tasks = [
        {"id": t.id, "title": t.title, "done": t.done, "due_date": iso(t.due_date)}
        for t in db.scalars(
            select(Task).where(or_(Task.done.is_(False), Task.done_at >= now - timedelta(days=1))).order_by(Task.done, Task.created_at)
        )
    ]
    deadlines = [
        {"id": p.id, "name": f"{p.client.name} · {p.name}", "due_date": iso(p.due_date)}
        for p in sorted((p for p in active_projects if p.due_date), key=lambda p: p.due_date)[:4]
    ]
    return {
        "today": today.isoformat(),
        "kpis": {
            "new_leads": new_week,
            "new_leads_prev": new_prev,
            "open_value": sum(l.value_eur for l in open_leads),
            "open_count": len(open_leads),
            "active_projects": len(active_projects),
            "waiting_on_client": sum(1 for p in active_projects if p.status == "client_review"),
            "unpaid_eur": sum(i["total_eur"] for i in unpaid),
            "overdue_count": len(overdue),
            "mrr": mrr_now,
            "mrr_prev": mrr_prev,
            "won_month": won_month,
        },
        "mrr_bars": bars,
        "stages": [{"key": s, "name": STAGE_NAMES[s], "count": stage_counts[s]} for s in STAGES if s != "lost"],
        "recent_leads": recent,
        "tasks": tasks,
        "deadlines": deadlines,
        "next_steps": next_steps.due(db, today, now),
    }


@router.get("/kpis")
def kpi_panel(db: Session = Depends(get_db)):
    """DASH-030: the plan's KPIs from the records, next to the 90-day targets."""
    return kpis.compute(db, today_local(db), utcnow())


@router.get("/counts")
def counts(db: Session = Depends(get_db)):
    """Badges for the sidebar."""
    today = today_local(db)
    return {
        "leads": db.scalar(select(func.count()).select_from(Lead).where(Lead.stage.in_(["new", "contacted", "audit", "proposal"]))) or 0,
        "new_leads": db.scalar(select(func.count()).select_from(Lead).where(Lead.stage == "new")) or 0,
        "clients": db.scalar(select(func.count()).select_from(Client).where(Client.status != "past")) or 0,
        "projects": db.scalar(select(func.count()).select_from(Project).where(Project.status.in_(["active", "client_review"]))) or 0,
        "invoices": db.scalar(select(func.count()).select_from(Invoice).where(Invoice.status == "sent", Invoice.due_date < today)) or 0,
        "chats_unread": db.scalar(
            select(func.count()).select_from(ChatConversation).where(
                ChatConversation.channel == "widget", ChatConversation.status == "open", ChatConversation.owner_unread.is_(True)
            )
        )
        or 0,
    }


# ---------------------------------------------------------------- tasks


class TaskIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    due_date: date | None = None


class TaskPatch(BaseModel):
    title: str | None = Field(default=None, max_length=200)
    done: bool | None = None
    due_date: date | None = None  # sending null clears it


@router.post("/tasks")
def create_task(body: TaskIn, db: Session = Depends(get_db)):
    t = Task(title=body.title.strip(), due_date=body.due_date)
    db.add(t)
    db.commit()
    return {"id": t.id, "title": t.title, "done": t.done, "due_date": iso(t.due_date)}


@router.patch("/tasks/{task_id}")
def patch_task(task_id: int, body: TaskPatch, db: Session = Depends(get_db)):
    t = db.get(Task, task_id) or _404()
    if body.title is not None:
        t.title = body.title.strip()
    if body.done is not None:
        t.done = body.done
        t.done_at = utcnow() if body.done else None
    if "due_date" in body.model_fields_set:
        t.due_date = body.due_date
    db.commit()
    return {"id": t.id, "title": t.title, "done": t.done, "due_date": iso(t.due_date)}


@router.delete("/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    t = db.get(Task, task_id) or _404()
    db.delete(t)
    db.commit()
    return {"ok": True}


def _404():
    raise HTTPException(404, "Not found.")


# ---------------------------------------------------------------- leads


def _marked(db: Session, views: list[dict]) -> list[dict]:
    """Add on_stop_list to lead views: the business is on the do-not-contact list (DASH-022)."""
    listed = stoplist.keys(db)
    for v in views:
        v["on_stop_list"] = bool(listed) and stoplist.key(v["business"]) in listed
    return views


def _detail(db: Session, lead: Lead) -> dict:
    d = _marked(db, [lead_detail(lead)])[0]
    d["duplicates"] = duplicates.find(db, lead)  # DASH-021: same email or phone elsewhere
    return d


def _refuse_listed_outreach(db: Session, business: str) -> None:
    if stoplist.listed(db, business):
        raise HTTPException(409, f"{business.strip()} asked us not to write again (do-not-contact list). Only answer if they write first.")


@router.get("/leads")
def list_leads(country: str | None = Query(default=None, max_length=2), q: str | None = Query(default=None, max_length=100), db: Session = Depends(get_db)):
    stmt = select(Lead).order_by(Lead.created_at.desc())
    if country:
        stmt = stmt.where(Lead.country == country.upper())
    if q:
        like = f"%{q}%"
        stmt = stmt.where(or_(Lead.business.ilike(like), Lead.contact_name.ilike(like), Lead.email.ilike(like), Lead.city.ilike(like)))
    return _marked(db, [lead_view(l) for l in db.scalars(stmt.limit(500))])


@router.get("/leads/{lead_id}")
def get_lead(lead_id: int, db: Session = Depends(get_db)):
    return _detail(db, db.get(Lead, lead_id) or _404())


class LeadIn(BaseModel):
    business: str = Field(default="", max_length=160)
    contact_name: str = Field(default="", max_length=120)
    email: str = Field(default="", max_length=254)
    phone: str = Field(default="", max_length=40)
    city: str = Field(default="", max_length=80)
    country: str = Field(default="", max_length=2)
    service: str = Field(default="", max_length=120)
    value_eur: int = Field(default=0, ge=0, le=1_000_000)
    source: str = Field(default="Other", max_length=40)
    message: str = Field(default="", max_length=4000)
    notes: str = Field(default="", max_length=4000)
    stage: str = Field(default="new", pattern="^(new|contacted|audit|proposal|won|lost)$")
    outreach: bool = False  # we wrote first
    next_action: str = Field(default="", max_length=200)
    next_action_on: date | None = None


class LeadPatch(BaseModel):
    business: str | None = Field(default=None, max_length=160)
    contact_name: str | None = Field(default=None, max_length=120)
    email: str | None = Field(default=None, max_length=254)
    phone: str | None = Field(default=None, max_length=40)
    city: str | None = Field(default=None, max_length=80)
    country: str | None = Field(default=None, max_length=2)
    service: str | None = Field(default=None, max_length=120)
    value_eur: int | None = Field(default=None, ge=0, le=1_000_000)
    source: str | None = Field(default=None, max_length=40)
    notes: str | None = Field(default=None, max_length=4000)
    stage: str | None = Field(default=None, pattern="^(new|contacted|audit|proposal|won|lost)$")
    outreach: bool | None = None
    next_action: str | None = Field(default=None, max_length=200)
    next_action_on: date | None = None


@router.post("/leads")
def create_lead(body: LeadIn, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    if not (body.business.strip() or body.contact_name.strip()):
        raise HTTPException(422, "Add a business or contact name.")
    if body.outreach:
        _refuse_listed_outreach(db, body.business)
    data = body.model_dump()
    data["country"] = data["country"].upper()
    lead = Lead(kind="manual", **data)
    lead.activity.append(LeadActivity(text=f"Lead added by hand ({body.source})"))
    db.add(lead)
    audit(db, _actor(admin), "lead.create", f"Added lead {lead.business or lead.contact_name}", ip=client_ip(request))
    db.commit()
    return _detail(db, lead)


@router.patch("/leads/{lead_id}")
def patch_lead(lead_id: int, body: LeadPatch, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    lead = db.get(Lead, lead_id) or _404()
    changes = body.model_dump(exclude_unset=True)
    if lead.stopped_at and ("stage" in changes and changes["stage"] != lead.stage or changes.get("outreach")):
        raise HTTPException(409, "This contact said stop. It is deleted within 8 days; nothing else can change.")
    newly_outreach = changes.get("outreach") and not lead.outreach
    renamed = "business" in changes and stoplist.key(changes["business"] or "") != stoplist.key(lead.business)
    if changes.get("outreach", lead.outreach) and (newly_outreach or renamed):
        _refuse_listed_outreach(db, changes.get("business") or lead.business)
    if "stage" in changes and changes["stage"] != lead.stage:
        old = lead.stage
        lead.activity.append(LeadActivity(text=f"Moved from {STAGE_NAMES[old]} to {STAGE_NAMES[changes['stage']]}"))
        lead.won_at = utcnow() if changes["stage"] == "won" else None
        audit(db, _actor(admin), "lead.stage", f"Changed lead stage: {lead.business or lead.contact_name} → {STAGE_NAMES[changes['stage']]}", ip=client_ip(request))
    for k, v in changes.items():
        setattr(lead, k, v.upper() if k == "country" and v else v)
    db.commit()
    return _detail(db, lead)


class ImportRow(BaseModel):
    business: str = Field(default="", max_length=160)
    contact_name: str = Field(default="", max_length=120)
    email: str = Field(default="", max_length=254)
    phone: str = Field(default="", max_length=40)
    city: str = Field(default="", max_length=80)
    country: str = Field(default="", max_length=2)
    service: str = Field(default="", max_length=120)
    website: str = Field(default="", max_length=300)
    value_eur: int = Field(default=0, ge=0, le=1_000_000)
    notes: str = Field(default="", max_length=4000)


class ImportIn(BaseModel):
    rows: list[ImportRow] = Field(max_length=500)
    source: str = Field(default="Research", max_length=40)
    outreach: bool = True  # researched leads: we would be the ones writing first


@router.post("/leads/import")
def import_leads(body: ImportIn, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    """Add researched leads in bulk (a CSV read in the browser). Skips rows with no name, businesses on the
    do-not-contact list, and anything that matches an existing lead by email or business name."""
    listed = stoplist.keys(db)
    emails = {e.casefold() for e in db.scalars(select(Lead.email).where(Lead.email != "")) if e}
    names = {stoplist.key(b) for b in db.scalars(select(Lead.business).where(Lead.business != "")) if b}
    added, skipped = 0, []
    for row in body.rows:
        label = row.business.strip() or row.contact_name.strip()
        if not label:
            skipped.append({"business": "", "reason": "No business or contact name"})
            continue
        k, mail = stoplist.key(row.business), row.email.strip().casefold()
        if k and k in listed:
            skipped.append({"business": label, "reason": "On the do-not-contact list"})
            continue
        if (mail and mail in emails) or (k and k in names):
            skipped.append({"business": label, "reason": "Already a lead"})
            continue
        data = row.model_dump()
        data["email"], data["country"] = row.email.strip(), row.country.upper()
        lead = Lead(kind="manual", source=body.source, outreach=body.outreach, stage="new", **data)
        lead.activity.append(LeadActivity(text=f"Imported from a list ({body.source})"))
        db.add(lead)
        emails.add(mail)
        names.add(k)
        added += 1
    audit(db, _actor(admin), "lead.import", f"Imported {added} leads ({body.source}), skipped {len(skipped)}", ip=client_ip(request))
    db.commit()
    return {"added": added, "skipped": skipped}


class MergeIn(BaseModel):
    from_id: int


@router.post("/leads/{lead_id}/merge")
def merge_lead(lead_id: int, body: MergeIn, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    """DASH-021: fold another lead for the same person into this one. Its activity, chats, bookings, work and offers move
    here, empty fields are filled from it, notes are joined, and the other lead is deleted."""
    if body.from_id == lead_id:
        raise HTTPException(422, "Choose another lead to merge.")
    lead = db.get(Lead, lead_id, with_for_update=True) or _404()
    other = db.get(Lead, body.from_id, with_for_update=True) or _404()
    if lead.stopped_at or other.stopped_at:
        raise HTTPException(409, "One of these contacts said stop. Leave both as they are; the stopped one is deleted within 8 days.")
    if other.client_id and lead.client_id and other.client_id != lead.client_id:
        raise HTTPException(409, "These leads belong to two different clients. Merge the clients by hand first.")
    if other.client_id and not lead.client_id:
        raise HTTPException(409, "The other lead is already a client. Open it and merge this one into it instead.")
    for model in (LeadActivity, ChatConversation, Booking, Job, Proposal):
        db.execute(update(model).where(model.lead_id == other.id).values(lead_id=lead.id))
    for field in ("business", "contact_name", "email", "phone", "city", "country", "service", "budget", "timeline", "website", "message"):
        if not getattr(lead, field) and getattr(other, field):
            setattr(lead, field, getattr(other, field))
    if other.notes.strip():
        lead.notes = (lead.notes.rstrip() + "\n\n" if lead.notes.strip() else "") + other.notes.strip()
    lead.value_eur = max(lead.value_eur, other.value_eur)
    lead.outreach = lead.outreach and other.outreach  # if either wrote to us first, they wrote first
    lead.details = {**(other.details or {}), **(lead.details or {})}
    if not lead.next_action_on or (other.next_action_on and other.next_action_on < lead.next_action_on):
        lead.next_action, lead.next_action_on = other.next_action or lead.next_action, other.next_action_on or lead.next_action_on
    name = other.business or other.contact_name or f"Lead #{other.id}"
    db.flush()
    db.delete(other)
    db.flush()
    db.refresh(lead)
    lead.activity.append(LeadActivity(text=f"Merged lead #{body.from_id} ({name}) into this one"))
    audit(db, _actor(admin), "lead.merge", f"Merged lead #{body.from_id} into #{lead.id}", ip=client_ip(request))
    db.commit()
    return _detail(db, lead)


@router.post("/leads/{lead_id}/stop")
def stop_lead(lead_id: int, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    """They said "stop", "jo" or "mos na shkruani": no more messages, the contact goes within 8 days and only the
    business name stays on the do-not-contact list (the promise on /privatesia, DASH-022)."""
    lead = db.get(Lead, lead_id) or _404()
    if lead.client_id:
        raise HTTPException(409, "This lead is a client now. Stop marketing messages by hand; the client record and agreement stay.")
    if lead.stopped_at:
        return _detail(db, lead)
    lead.stopped_at = utcnow()
    if lead.stage != "lost":
        lead.stage = "lost"
    kept = stoplist.add(db, lead.business)
    lead.activity.append(
        LeadActivity(
            text="Said stop. No more messages in any channel. The contact is deleted within 8 days"
            + ("; the business name stays on the do-not-contact list." if kept or stoplist.listed(db, lead.business) else "; there is no business name to keep on the list.")
        )
    )
    audit(db, _actor(admin), "lead.stop", f"Stop recorded for {lead.business or 'a lead without a business name'} (#{lead.id})", ip=client_ip(request))
    db.commit()
    return _detail(db, lead)


@router.get("/do-not-contact")
def list_do_not_contact(db: Session = Depends(get_db)):
    rows = db.scalars(select(DoNotContact).order_by(DoNotContact.business))
    return [{"id": r.id, "business": r.business, "created_at": iso(r.created_at)} for r in rows]


@router.delete("/do-not-contact/{entry_id}")
def remove_do_not_contact(entry_id: int, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    """Only for a name added by mistake, or when the business itself asks to hear from us again."""
    row = db.get(DoNotContact, entry_id) or _404()
    audit(db, _actor(admin), "stoplist.remove", f"Removed {row.business} from the do-not-contact list", ip=client_ip(request))
    db.delete(row)
    db.commit()
    return {"ok": True}


@router.delete("/leads/{lead_id}")
def delete_lead(lead_id: int, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    lead = db.get(Lead, lead_id) or _404()
    audit(db, _actor(admin), "lead.delete", f"Deleted lead {lead.business or lead.contact_name} (#{lead.id})", ip=client_ip(request))
    db.delete(lead)
    db.commit()
    return {"ok": True}


class ConvertIn(BaseModel):
    client_id: int | None = None  # use this existing client
    new: bool = False  # make a new client even if one has the same email


@router.post("/leads/{lead_id}/convert")
def convert_lead(lead_id: int, request: Request, body: ConvertIn | None = None, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    """Turn a lead into a client (and mark it won). If clients share its email, the owner picks: anyone can type any
    email in the form, so a lead is never linked to a client by itself."""
    body = body or ConvertIn()
    lead = db.get(Lead, lead_id, with_for_update=True) or _404()  # so work being added now is moved too
    if lead.client_id:
        return {"client_id": lead.client_id}
    if lead.stopped_at:  # a client is never deleted, so converting would break the 8-day promise
        raise HTTPException(409, "This contact said stop and is deleted within 8 days. If they come back and want to work with us, add them again.")
    email = lead.email.strip().lower()
    if email and not body.client_id and not body.new:
        same = db.scalars(select(Client).where(func.lower(func.trim(Client.email)) == email).order_by(Client.id)).all()
        if same:
            return {"client_id": None, "matches": [{"id": m.id, "name": m.name, "status": m.status} for m in same]}
    if body.client_id:
        c = db.get(Client, body.client_id) or _404()
    else:
        c = _client_from(db, lead)
    lead.client_id = c.id
    db.execute(update(Job).where(Job.lead_id == lead.id).values(lead_id=None, client_id=c.id))
    if lead.stage != "won":
        lead.stage = "won"
        lead.won_at = utcnow()
    how = "Linked to" if body.client_id else "Converted to"
    lead.activity.append(LeadActivity(text=f"{how} client {c.name}"))
    db.add(ClientActivity(client_id=c.id, text="Lead linked to this client" if body.client_id else "Client created from a lead"))
    audit(
        db,
        _actor(admin),
        "lead.link" if body.client_id else "client.create",
        f"{how} client {c.name}: lead #{lead.id}",
        ip=client_ip(request),
    )
    db.commit()
    return {"client_id": c.id}


def _client_from(db: Session, lead: Lead) -> Client:
    name = lead.business or lead.contact_name or f"Client {lead.id}"
    lang = (lead.details or {}).get("language")
    c = Client(
        name=name,
        slug=unique_slug(db, Client, slugify(name)),
        city=lead.city,
        country=lead.country or "KS",
        contact_name=lead.contact_name,
        email=lead.email,
        phone=lead.phone,
        services=lead.service,
        status="onboarding",
        since=today_local(db),
        language=lang if lang in ("sq", "en", "de") else "sq",
    )
    db.add(c)
    db.flush()
    return c


# ---------------------------------------------------------------- clients


@router.get("/clients")
def list_clients(q: str | None = Query(default=None, max_length=100), db: Session = Depends(get_db)):
    stmt = select(Client).order_by(Client.created_at.desc())
    if q:
        like = f"%{q}%"
        stmt = stmt.where(or_(Client.name.ilike(like), Client.city.ilike(like), Client.contact_name.ilike(like)))
    today = today_local(db)
    return [client_view(db, c, today) for c in db.scalars(stmt)]


class ClientIn(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    city: str = Field(default="", max_length=80)
    country: str = Field(default="KS", pattern="^(KS|AL|MK|OT)$")
    contact_name: str = Field(default="", max_length=120)
    email: str = Field(default="", max_length=254)
    phone: str = Field(default="", max_length=40)
    services: str = Field(default="", max_length=200)
    status: str = Field(default="onboarding", pattern="^(onboarding|active|paused|past)$")
    since: date | None = None
    notes: str = Field(default="", max_length=4000)
    vat_registered: bool = False
    language: str = Field(default="sq", pattern="^(sq|en|de|mk)$")
    color: str = Field(default="#0B2A5C", pattern="^#[0-9A-Fa-f]{6}$")


class ClientPatch(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=160)
    city: str | None = Field(default=None, max_length=80)
    country: str | None = Field(default=None, pattern="^(KS|AL|MK|OT)$")
    contact_name: str | None = Field(default=None, max_length=120)
    email: str | None = Field(default=None, max_length=254)
    phone: str | None = Field(default=None, max_length=40)
    services: str | None = Field(default=None, max_length=200)
    status: str | None = Field(default=None, pattern="^(onboarding|active|paused|past)$")
    since: date | None = None
    notes: str | None = Field(default=None, max_length=4000)
    vat_registered: bool | None = None
    language: str | None = Field(default=None, pattern="^(sq|en|de|mk)$")
    color: str | None = Field(default=None, pattern="^#[0-9A-Fa-f]{6}$")
    portal_enabled: bool | None = None
    portal_show_invoices: bool | None = None
    portal_allow_uploads: bool | None = None
    portal_approvals: bool | None = None
    portal_email_updates: bool | None = None


@router.post("/clients")
def create_client(body: ClientIn, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    c = Client(slug=unique_slug(db, Client, slugify(body.name)), **body.model_dump())
    c.since = c.since or today_local(db)
    db.add(c)
    db.flush()
    db.add(ClientActivity(client_id=c.id, text="Client created"))
    audit(db, _actor(admin), "client.create", f"Created client {c.name}", ip=client_ip(request))
    db.commit()
    return client_view(db, c, today_local(db))


@router.get("/clients/{client_id}")
def get_client(client_id: int, db: Session = Depends(get_db)):
    c = db.get(Client, client_id) or _404()
    today = today_local(db)
    data = client_view(db, c, today)
    data["projects"] = [project_view(p) for p in db.scalars(select(Project).where(Project.client_id == c.id).order_by(Project.created_at.desc()))]
    data["invoices"] = [invoice_view(db, i, today) for i in db.scalars(select(Invoice).where(Invoice.client_id == c.id).order_by(Invoice.issue_date.desc()))]
    return data


@router.patch("/clients/{client_id}")
def patch_client(client_id: int, body: ClientPatch, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    c = db.get(Client, client_id) or _404()
    was_open = c.portal_enabled
    for k, v in body.model_dump(exclude_unset=True).items():
        if v is not None:
            setattr(c, k, v)
    if was_open and not c.portal_enabled:
        _close_portal(db, [u.email for u in c.users])
    audit(db, _actor(admin), "client.update", f"Updated client {c.name}", ip=client_ip(request))
    db.commit()
    return client_view(db, c, today_local(db))


def _cell(v) -> str:
    """CSV cell safe to open in Excel or Sheets: text starting with = + - @ (or a tab/CR) would run as a formula,
    so it gets a leading apostrophe. Numbers are left as numbers."""
    if v is None:
        return ""
    if isinstance(v, (int, float)):
        return str(v)
    t = str(v)
    return "'" + t if t[:1] in ("=", "+", "-", "@", "\t", "\r") else t


@router.get("/clients.csv")
def export_clients(request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    import csv
    import io

    from fastapi.responses import Response

    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["name", "city", "country", "contact", "email", "phone", "services", "status", "since", "mrr_eur"])
    today = today_local(db)
    for c in db.scalars(select(Client).order_by(Client.name)):
        v = client_view(db, c, today)
        w.writerow([_cell(x) for x in (c.name, c.city, c.country, c.contact_name, c.email, c.phone, c.services, c.status, iso(c.since), v["mrr"])])
    audit(db, _actor(admin), "client.export", "Exported client list (CSV)", ip=client_ip(request))
    db.commit()
    return Response(buf.getvalue(), media_type="text/csv", headers={"Content-Disposition": 'attachment; filename="krijo-clients.csv"'})


class SubIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    monthly_eur: int = Field(ge=0, le=100_000)
    start_date: date
    end_date: date | None = None


@router.post("/clients/{client_id}/subscriptions")
def add_subscription(client_id: int, body: SubIn, db: Session = Depends(get_db)):
    c = db.get(Client, client_id) or _404()
    c.subscriptions.append(Subscription(**body.model_dump()))
    db.add(ClientActivity(client_id=c.id, text=f"Monthly plan added: {body.name} €{body.monthly_eur}/mo"))
    db.commit()
    return client_view(db, c, today_local(db))


@router.patch("/subscriptions/{sub_id}")
def end_subscription(sub_id: int, body: SubIn, db: Session = Depends(get_db)):
    s = db.get(Subscription, sub_id) or _404()
    for k, v in body.model_dump().items():
        setattr(s, k, v)
    db.commit()
    c = db.get(Client, s.client_id)
    return client_view(db, c, today_local(db))


@router.delete("/subscriptions/{sub_id}")
def delete_subscription(sub_id: int, db: Session = Depends(get_db)):
    s = db.get(Subscription, sub_id) or _404()
    cid = s.client_id
    db.delete(s)
    db.commit()
    return client_view(db, db.get(Client, cid), today_local(db))


def _close_portal(db: Session, emails: list[str]) -> None:
    """Sign these portal users out everywhere and burn their unused codes (SEC-003).
    Turning the portal back on later then needs a fresh sign-in."""
    if not emails:
        return
    now = utcnow()
    ids = select(ClientUser.id).where(ClientUser.email.in_(emails))
    db.execute(
        update(PortalSession)
        .where(PortalSession.client_user_id.in_(ids), PortalSession.revoked_at.is_(None))
        .values(revoked_at=now)
    )
    db.execute(update(PortalCode).where(PortalCode.email.in_(emails), PortalCode.used_at.is_(None)).values(used_at=now))


class InviteIn(BaseModel):
    email: EmailStr
    name: str = Field(default="", max_length=120)
    send_email: bool = True


@router.post("/clients/{client_id}/users")
def invite_user(client_id: int, body: InviteIn, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    c = db.get(Client, client_id) or _404()
    email = str(body.email).lower()
    existing = db.scalar(select(ClientUser).where(ClientUser.email == email))
    if existing and existing.client_id != c.id:
        raise HTTPException(409, "This email already has portal access for another client.")
    if not existing:
        db.add(ClientUser(client_id=c.id, email=email, name=body.name.strip()))
        db.add(ClientActivity(client_id=c.id, text=f"Portal access given to {email}"))
    audit(db, _actor(admin), "portal.invite", f"Gave portal access to {email} for {c.name}", ip=client_ip(request))
    db.commit()
    db.refresh(c)
    if body.send_email:
        notify.portal_invite(db, c, email, body.name)
    return client_view(db, c, today_local(db))


@router.delete("/client-users/{user_id}")
def remove_user(user_id: int, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    u = db.get(ClientUser, user_id) or _404()
    cid = u.client_id
    _close_portal(db, [u.email])
    audit(db, _actor(admin), "portal.revoke", f"Removed portal access for {u.email}", ip=client_ip(request))
    db.delete(u)
    db.commit()
    return client_view(db, db.get(Client, cid), today_local(db))
