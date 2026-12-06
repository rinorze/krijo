"""Admin: written offers (DASH-020). Built from the price list, sent, then accepted or declined.

Accepting creates the project and a first-payment task on Overview. Only a draft can be changed; a sent offer is the
version the client saw, so it stays as it was.
"""

from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import price_list, proposals
from ..db import get_db, utcnow
from ..deps import current_admin, require_csrf_header
from ..models import AdminUser, Client, ClientActivity, Lead, LeadActivity, Project, ProjectPhase, ProjectTask, ProjectTemplate, Proposal, ProposalItem, Task
from ..security import audit, client_ip
from ..util import today_local
from .admin_crm import STAGE_NAMES

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_csrf_header), Depends(current_admin)])

VALID_DAYS = 14  # proposal-sq.md: "14 ditë nga data e ofertës"


def _404():
    raise HTTPException(404, "Not found.")


def _actor(admin: AdminUser) -> str:
    return f"admin:{admin.id}"


class ItemIn(BaseModel):
    key: str = Field(default="custom", max_length=40)
    name: str = Field(default="", max_length=160)
    qty: int = Field(default=1, ge=1, le=1000)
    unit_eur: int = Field(default=0, ge=0, le=100_000)  # used for custom lines only; catalog lines take the list price
    monthly: bool = False  # custom lines only


class ProposalIn(BaseModel):
    lead_id: int | None = None
    client_id: int | None = None
    title: str = Field(min_length=1, max_length=160)
    understood: str = Field(default="", max_length=4000)
    days: int = Field(default=0, ge=0, le=365)
    rush: bool = False
    discount_pct: int = Field(default=0, ge=0, le=50)
    discount_label: str = Field(default="", max_length=80)
    valid_until: date | None = None
    items: list[ItemIn] = Field(default_factory=list, max_length=40)


class ProposalPatch(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    understood: str | None = Field(default=None, max_length=4000)
    days: int | None = Field(default=None, ge=0, le=365)
    rush: bool | None = None
    discount_pct: int | None = Field(default=None, ge=0, le=50)
    discount_label: str | None = Field(default=None, max_length=80)
    valid_until: date | None = None
    items: list[ItemIn] | None = Field(default=None, max_length=40)


def _items(body_items: list[ItemIn]) -> list[ProposalItem]:
    """Catalog lines always take today's list price, so an offer can't drift from /cmimet by accident."""
    cat = {c["key"]: c for c in price_list.catalog()}
    out = []
    for pos, it in enumerate(body_items):
        if it.key == "custom":
            if not it.name.strip():
                raise HTTPException(422, "A custom line needs a name.")
            out.append(ProposalItem(position=pos, key="custom", name=it.name.strip(), qty=it.qty, unit_eur=it.unit_eur, monthly=it.monthly))
            continue
        c = cat.get(it.key)
        if c is None:
            raise HTTPException(422, f"“{it.key}” isn't on the price list.")
        out.append(
            ProposalItem(position=pos, key=c["key"], name=c["name"], qty=it.qty, unit_eur=c["unit_eur"], per=c["per"], package=c["package"], monthly=c["monthly"])
        )
    return out


def _owner(db: Session, p: Proposal) -> tuple[str, str, str]:
    """Business, city and contact person for the offer text."""
    if p.client_id and (c := db.get(Client, p.client_id)):
        return c.name, c.city, c.contact_name
    if p.lead_id and (l := db.get(Lead, p.lead_id)):
        return l.business or l.contact_name or f"Lead #{l.id}", l.city, l.contact_name
    return "", "", ""


def _get(db: Session, pid: int) -> Proposal:
    return db.get(Proposal, pid) or _404()


def _draft(p: Proposal) -> None:
    if p.status != "draft":
        raise HTTPException(409, "This offer was already sent, so it stays as the client saw it. Make a new offer for changes.")


@router.get("/price-list")
def price_list_view():
    return {"items": price_list.catalog(), "rush_pct": price_list.rush_pct(), "valid_days": VALID_DAYS}


@router.get("/proposals")
def list_proposals(lead_id: int | None = Query(default=None), client_id: int | None = Query(default=None), db: Session = Depends(get_db)):
    q = select(Proposal).order_by(Proposal.created_at.desc())
    if lead_id is not None:
        q = q.where(Proposal.lead_id == lead_id)
    if client_id is not None:
        q = q.where(Proposal.client_id == client_id)
    return [proposals.view(p) for p in db.scalars(q.limit(200))]


@router.post("/proposals")
def create_proposal(body: ProposalIn, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    if (body.lead_id is None) == (body.client_id is None):
        raise HTTPException(422, "An offer belongs to one lead or one client.")
    if body.lead_id is not None:
        lead = db.get(Lead, body.lead_id) or _404()
        if lead.stopped_at:
            raise HTTPException(409, "This contact said stop. Don't send them an offer.")
    if body.client_id is not None:
        db.get(Client, body.client_id) or _404()
    today = today_local(db)
    data = body.model_dump(exclude={"items"})
    p = Proposal(**data, number=proposals.next_number(db, today))
    p.valid_until = body.valid_until or today + timedelta(days=VALID_DAYS)
    p.items = _items(body.items)
    db.add(p)
    db.flush()
    audit(db, _actor(admin), "proposal.create", f"Offer {p.number} drafted: {p.title}", ip=client_ip(request))
    db.commit()
    return proposals.view(p)


@router.get("/proposals/{pid}")
def get_proposal(pid: int, db: Session = Depends(get_db)):
    return proposals.view(_get(db, pid))


@router.patch("/proposals/{pid}")
def patch_proposal(pid: int, body: ProposalPatch, db: Session = Depends(get_db)):
    p = _get(db, pid)
    _draft(p)
    ch = body.model_dump(exclude_unset=True, exclude={"items"})
    for k, v in ch.items():
        setattr(p, k, v)
    if body.items is not None:
        p.items = _items(body.items)
    db.commit()
    return proposals.view(p)


@router.get("/proposals/{pid}/text")
def proposal_text(pid: int, db: Session = Depends(get_db)):
    p = _get(db, pid)
    business, city, contact = _owner(db, p)
    text = proposals.text(p, business, city, contact, (p.sent_at.date() if p.sent_at else today_local(db)))
    return {"text": text, "title": p.title, "ref": p.number, "to": business, "lang": "sq", "langs": ["sq"]}


@router.post("/proposals/{pid}/sent")
def mark_sent(pid: int, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    """The owner sent it (email, WhatsApp, Viber). The lead moves to Proposal, which the KPI panel counts as an offer."""
    p = _get(db, pid)
    _draft(p)
    if not p.items:
        raise HTTPException(422, "Add at least one line before sending.")
    lead = db.get(Lead, p.lead_id) if p.lead_id else None
    if lead and lead.stopped_at:
        raise HTTPException(409, "This contact said stop. Don't send them an offer.")
    p.status, p.sent_at = "sent", utcnow()
    if lead:
        if lead.stage in ("new", "contacted", "audit"):
            lead.activity.append(LeadActivity(text=f"Moved from {STAGE_NAMES[lead.stage]} to Proposal"))
            lead.stage = "proposal"
        lead.activity.append(LeadActivity(text=f"Offer {p.number} sent: {proposals.totals(p)['total']} €"))
    audit(db, _actor(admin), "proposal.sent", f"Offer {p.number} marked as sent", ip=client_ip(request))
    db.commit()
    return proposals.view(p)


# The project template for each package, by its seeded name. If the owner renames or archives it, the project gets
# the four phases below instead. Every phase has at least one task: a phase without tasks counts as finished.
TEMPLATE_FOR = {
    "web.start": "Website · Start",
    "web.biznes": "Website · Biznes",
    "web.dyqan": "Online store",
    "web.redesign": "Redesign",
    "brand.identity": "Brand identity",
    "brand.logo": "Logo",
}
PHASES = [
    {"en": "Brief", "sq": "Brief", "tasks": ["First 50% and materials received"]},
    {"en": "Design", "sq": "Dizajni", "tasks": ["Design sent for approval"]},
    {"en": "Build", "sq": "Ndërtimi", "tasks": ["Final version sent for the client's check"]},
    {"en": "Launch", "sq": "Lansimi", "tasks": ["Second 50% received, then launch"]},
]


def _template(db: Session, p: Proposal) -> ProjectTemplate | None:
    for it in p.items:
        name = TEMPLATE_FOR.get(it.key)
        if name and (t := db.scalar(select(ProjectTemplate).where(ProjectTemplate.name == name, ProjectTemplate.active.is_(True)))):
            return t
    return None


@router.post("/proposals/{pid}/accept")
def accept(pid: int, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    """They wrote "E pranoj ofertën". Creates the project and the task to ask for the first 50%."""
    p = _get(db, pid)
    if p.status != "sent":
        raise HTTPException(409, "Only a sent offer can be accepted.")
    lead = db.get(Lead, p.lead_id) if p.lead_id else None
    client_id = p.client_id or (lead.client_id if lead else None)
    if not client_id:
        raise HTTPException(409, "Convert the lead to a client first (Leads → Convert to client), then accept the offer.")
    client = db.get(Client, client_id) or _404()
    t = proposals.totals(p)
    p.status, p.accepted_at, p.client_id = "accepted", utcnow(), client.id
    tpl = _template(db, p)
    project = Project(
        client_id=client.id, name=p.title, template_id=tpl.id if tpl else None, template_name=f"Offer {p.number}", value_eur=t["total"], currency="EUR"
    )
    phases = [ph for ph in (tpl.phases if tpl else []) if ph.get("tasks")] or PHASES
    for i, ph in enumerate(phases):
        phase = ProjectPhase(position=i, name_en=ph.get("en", f"Phase {i + 1}"), name_sq=ph.get("sq", ph.get("en", "")))
        phase.tasks = [ProjectTask(position=j, title=title) for j, title in enumerate(ph["tasks"])]
        project.phases.append(phase)
    if tpl:
        tpl.used_count += 1
    db.add(project)
    db.flush()
    p.project_id = project.id
    db.add(Task(title=f"Ask {client.name} for the first payment: {t['first_half']} € (50%), offer {p.number}", due_date=today_local(db)))
    db.add(ClientActivity(client_id=client.id, text=f"Offer {p.number} accepted: {t['total']} €"))
    if lead:
        if lead.stage != "won":
            lead.activity.append(LeadActivity(text=f"Moved from {STAGE_NAMES[lead.stage]} to Won"))
            lead.stage, lead.won_at = "won", utcnow()
        lead.activity.append(LeadActivity(text=f"Offer {p.number} accepted"))
    audit(db, _actor(admin), "proposal.accept", f"Offer {p.number} accepted; project created for {client.name}", ip=client_ip(request))
    db.commit()
    return proposals.view(p)


@router.post("/proposals/{pid}/decline")
def decline(pid: int, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    p = _get(db, pid)
    if p.status != "sent":
        raise HTTPException(409, "Only a sent offer can be declined.")
    p.status, p.declined_at = "declined", utcnow()
    if p.lead_id and (lead := db.get(Lead, p.lead_id)):
        lead.activity.append(LeadActivity(text=f"Offer {p.number} declined"))
    audit(db, _actor(admin), "proposal.decline", f"Offer {p.number} declined", ip=client_ip(request))
    db.commit()
    return proposals.view(p)


@router.delete("/proposals/{pid}")
def delete_proposal(pid: int, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    p = _get(db, pid)
    if p.status in ("sent", "accepted"):
        raise HTTPException(409, "A sent or accepted offer stays on record. Mark it declined instead.")
    audit(db, _actor(admin), "proposal.delete", f"Offer {p.number} deleted", ip=client_ip(request))
    db.delete(p)
    db.commit()
    return {"ok": True}
