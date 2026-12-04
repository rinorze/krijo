"""Admin: service starting points, jobs and the client papers checklist. Nothing here sends anything to a client."""

import copy
from typing import Annotated, Literal
from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field, StringConstraints, model_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db, utcnow
from ..deps import current_admin, require_csrf_header
from ..models import AdminUser, Client, Job, JobPaper, JobService, Lead, StartingPoint
from ..security import audit, client_ip
from .. import papers as paper_texts
from ..starting_points import PAPERS, ensure_starting_points, next_ref
from ..util import iso, today_local

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_csrf_header), Depends(current_admin)])


def _404():
    raise HTTPException(404, "Not found.")


def _actor(admin: AdminUser) -> str:
    return f"admin:{admin.id}"


# ---------------------------------------------------------------- starting points

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
Line = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=400)]
Lines = Annotated[list[Line], Field(min_length=1, max_length=30)]
Pair = Annotated[list[Line], Field(min_length=2, max_length=2)]
Note = Annotated[str, StringConstraints(strip_whitespace=True, max_length=2000)]


class FirstIn(BaseModel):
    sq: Pair
    en: Pair
    de: Pair


class DraftIn(BaseModel):
    title: Name
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]


class ContentIn(BaseModel):
    first: FirstIn
    questions: Lines
    access: Lines
    checks: Lines
    included: Lines
    not_included: Lines
    client_tasks: Lines
    steps: Lines
    handover: Lines
    drafts: Annotated[list[DraftIn], Field(min_length=1, max_length=20)]


class ConfirmedIn(BaseModel):
    checklist: bool = False
    sample: bool = False
    limits: bool = False
    price: bool = False


class DeliveryIn(BaseModel):
    checklist: Note = ""
    sample_url: Annotated[str, StringConstraints(strip_whitespace=True, max_length=300)] = ""
    limits: Note = ""
    confirmed: ConfirmedIn = Field(default_factory=ConfirmedIn)


class StartingPointIn(BaseModel):
    name_en: Name
    name_sq: Name
    status: Literal["available", "brief", "ask", "off"]
    price_type: Literal["fixed", "from", "brief"]
    content: ContentIn
    delivery: DeliveryIn


def starting_point_view(s: StartingPoint) -> dict:
    return {
        "key": s.key,
        "name_en": s.name_en,
        "name_sq": s.name_sq,
        "group": s.grp,
        "status": s.status,
        "price_type": s.price_type,
        "content": s.content,
        "delivery": s.delivery,
        "version": s.version,
    }


def _is_web_address(url: str) -> bool:
    try:
        parts = urlsplit(url)
        return parts.scheme in ("http", "https") and bool(parts.hostname)
    except ValueError:
        return False


@router.get("/starting-points")
def list_starting_points(db: Session = Depends(get_db)):
    ensure_starting_points(db)
    return [starting_point_view(s) for s in db.scalars(select(StartingPoint).order_by(StartingPoint.position, StartingPoint.id))]


@router.put("/starting-points/{key}")
def update_starting_point(
    key: str, body: StartingPointIn, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)
):
    d = body.delivery
    if d.sample_url and not _is_web_address(d.sample_url):
        raise HTTPException(422, "The sample link must start with https:// or http://.")
    if body.status == "available" and not (d.checklist and d.sample_url and d.limits and all(d.confirmed.model_dump().values())):
        raise HTTPException(422, "Before choosing “Available now”, fill in the checklist, sample link and limits, then tick all four checks.")
    s = db.scalar(select(StartingPoint).where(StartingPoint.key == key).with_for_update()) or _404()
    new = body.model_dump()
    if any(getattr(s, k) != new[k] for k in ("name_en", "name_sq", "price_type", "content")):
        s.version += 1
    old_status = s.status
    for k, v in new.items():
        setattr(s, k, v)
    change = f" ({old_status} → {s.status})" if s.status != old_status else ""
    audit(db, _actor(admin), "starting_point.update", f"Updated starting point {s.name_en}{change}", ip=client_ip(request))
    db.commit()
    return starting_point_view(s)


# ---------------------------------------------------------------- jobs, services and papers

PAPER_INFO = {kind: {"name": name, "stage": stage, "locked": locked} for kind, name, stage, locked in PAPERS}
ONE_OWNER = "Choose one lead or one client."
ANSWERS = ("first", "questions")
TICKS = ("access", "checks", "steps", "handover")

ItemKey = Annotated[str, StringConstraints(pattern=r"^[a-z]+:(0|[1-9][0-9]?)$")]


class JobIn(BaseModel):
    lead_id: int | None = None
    client_id: int | None = None
    job_id: int | None = None  # add to this job; leave it out to start a new one
    keys: Annotated[list[str], Field(min_length=1, max_length=20)]
    allow_duplicate: bool = False

    @model_validator(mode="after")
    def one_owner(self):
        if (self.lead_id is None) == (self.client_id is None):
            raise ValueError(ONE_OWNER)
        return self


class AnswerIn(BaseModel):
    key: ItemKey
    text: Annotated[str, StringConstraints(strip_whitespace=True, max_length=4000)]


class TickIn(BaseModel):
    key: ItemKey
    done: bool


class JobServicePatch(BaseModel):
    """Only the fields that are sent are changed. An empty price means there isn't one yet."""

    answer: AnswerIn | None = None
    tick: TickIn | None = None
    price_type: Literal["fixed", "from", "brief"] = "brief"
    price_eur: Annotated[int, Field(strict=True, ge=1, le=1_000_000)] | None = None
    status: Literal["gathering", "checking", "ready", "stopped"] = "gathering"


class JobPaperPatch(BaseModel):
    status: Literal["not_sent", "sent", "waiting", "done"]


def service_view(s: JobService) -> dict:
    fields = ("id", "key", "name_en", "name_sq", "version", "content", "answers", "ticks", "price_type", "price_eur", "status")
    return {f: getattr(s, f) for f in fields}


def paper_view(p: JobPaper) -> dict:
    has_en = "en" in paper_texts.texts().get(p.kind, {})
    return {"id": p.id, "kind": p.kind, **PAPER_INFO[p.kind], "status": p.status, "dates": p.dates, "has_en": has_en}


def job_view(job: Job) -> dict:
    return {
        "id": job.id,
        "ref": job.ref,
        "created_at": iso(job.created_at),
        "services": [service_view(s) for s in job.services],
        "papers": [paper_view(p) for p in job.papers],
    }


def _owner(db: Session, lead_id: int | None, client_id: int | None, *, lock: bool = False) -> dict:
    """Who the work belongs to, as {"lead_id": 1} or {"client_id": 1}. A converted lead's work is on its client."""
    if client_id is None:
        lead = db.get(Lead, lead_id, with_for_update=lock) or _404()
        if lead.client_id is None:
            return {"lead_id": lead.id}
        client_id = lead.client_id
    client = db.get(Client, client_id, with_for_update=lock) or _404()
    return {"client_id": client.id}


def _locked(db: Session, model, item_id: int):
    """A service or paper, locked for a save. Its lead is locked first, the same order as deleting a lead."""
    job = db.execute(select(Job.lead_id).join(model).where(model.id == item_id)).first() or _404()
    if job.lead_id is not None:
        db.get(Lead, job.lead_id, with_for_update=True)
    return db.get(model, item_id, with_for_update=True) or _404()


def _touch(db: Session, job: Job) -> None:
    """Work on a lead counts as activity, so the 12-month cleanup keeps it."""
    if job.lead_id is not None:
        db.get(Lead, job.lead_id).updated_at = utcnow()


def _check_key(content: dict, key: str, parts: tuple[str, ...]) -> None:
    part, number = key.split(":")
    items = content["first"]["sq"] if part == "first" else content.get(part, [])
    if part not in parts or int(number) >= len(items):
        raise HTTPException(422, "That item isn't on this service.")


@router.get("/jobs")
def list_jobs(lead_id: int | None = None, client_id: int | None = None, db: Session = Depends(get_db)):
    if (lead_id is None) == (client_id is None):
        raise HTTPException(422, ONE_OWNER)
    owner = _owner(db, lead_id, client_id)
    return [job_view(j) for j in db.scalars(select(Job).filter_by(**owner).order_by(Job.id))]


@router.post("/jobs")
def add_services(body: JobIn, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    """Start a job, or add to one. A service the owner already has is only added again after a clear yes."""
    ensure_starting_points(db)  # this commits, so it has to come before the lock
    owner = _owner(db, body.lead_id, body.client_id, lock=True)
    job = None
    if body.job_id is not None:
        job = db.scalar(select(Job).filter_by(id=body.job_id, **owner)) or _404()
    keys = list(dict.fromkeys(body.keys))
    points = {s.key: s for s in db.scalars(select(StartingPoint).where(StartingPoint.key.in_(keys)))}
    if len(points) < len(keys):
        raise HTTPException(422, "Choose services from the list.")
    if not body.allow_duplicate:
        have = set(db.scalars(select(JobService.key).join(Job).filter_by(**owner)))
        duplicates = [points[k].name_en for k in keys if k in have]
        if duplicates:
            return {"job": None, "duplicates": duplicates}
    action = "job.add" if job else "job.create"
    if job is None:
        job = Job(ref=next_ref(db), **owner)
        job.papers = [JobPaper(kind=kind) for kind in PAPER_INFO]
        db.add(job)
    for k in keys:
        p = points[k]
        job.services.append(
            JobService(
                key=p.key, name_en=p.name_en, name_sq=p.name_sq, version=p.version, content=copy.deepcopy(p.content), price_type=p.price_type
            )
        )
    _touch(db, job)
    names = ", ".join(points[k].name_en for k in keys)
    audit(db, _actor(admin), action, f"{job.ref}: added {names}", ip=client_ip(request))
    db.commit()
    db.refresh(job, ["created_at"])  # same time zone as when it is read later
    return {"job": job_view(job), "duplicates": []}


@router.patch("/job-services/{service_id}")
def update_service(
    service_id: int, body: JobServicePatch, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)
):
    s = _locked(db, JobService, service_id)
    if body.answer:
        _check_key(s.content, body.answer.key, ANSWERS)
    if body.tick:
        _check_key(s.content, body.tick.key, TICKS)
    # JSON columns only save when they get a new value, so these build new ones
    if body.answer:
        answers = {k: v for k, v in s.answers.items() if k != body.answer.key}
        s.answers = {**answers, body.answer.key: body.answer.text} if body.answer.text else answers
    if body.tick:
        ticks = [k for k in s.ticks if k != body.tick.key]
        s.ticks = [*ticks, body.tick.key] if body.tick.done else ticks
    changes = []
    for field in ("status", "price_type", "price_eur"):
        new = getattr(body, field)
        if field in body.model_fields_set and new != getattr(s, field):
            changes.append(f"{field} {getattr(s, field)} → {new}")
            setattr(s, field, new)
    if changes:
        audit(db, _actor(admin), "job.service", f"{s.job.ref}: {s.name_en}: {', '.join(changes)}", ip=client_ip(request))
    _touch(db, s.job)
    db.commit()
    return service_view(s)


@router.get("/job-papers/{paper_id}/text")
def paper_text(paper_id: int, lang: Literal["sq", "en"] = "sq", db: Session = Depends(get_db)):
    """DASH-023: the paper's client text to copy, with the name, reference and services filled in. Sends nothing."""
    p = db.get(JobPaper, paper_id) or _404()
    if PAPER_INFO[p.kind]["locked"]:
        raise HTTPException(409, "Locked until the lawyer approves it.")
    if lang not in paper_texts.texts()[p.kind]:
        raise HTTPException(404, "This paper has no English text yet.")
    job = p.job
    owner = db.get(Client, job.client_id) if job.client_id else db.get(Lead, job.lead_id)
    names = [s.name_sq if lang == "sq" else s.name_en for s in job.services if s.status != "stopped"]
    out = paper_texts.fill(p.kind, lang, ref=job.ref, contact=owner.contact_name if owner else "", services=names)
    paper = paper_texts.texts()[p.kind]
    to = (owner.name if isinstance(owner, Client) else (owner.business or owner.contact_name)) if owner else ""
    title = paper["title"] if lang == "sq" else PAPER_INFO[p.kind]["name"]
    return {**out, "title": title, "ref": job.ref, "to": to, "langs": [x for x in ("sq", "en") if x in paper]}


@router.patch("/job-papers/{paper_id}")
def update_paper(
    paper_id: int, body: JobPaperPatch, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)
):
    p = _locked(db, JobPaper, paper_id)
    info = PAPER_INFO[p.kind]
    if info["locked"]:
        raise HTTPException(409, "Locked until the lawyer approves it.")
    audit(db, _actor(admin), "job.paper", f"{p.job.ref}: {info['name']}: {p.status} → {body.status}", ip=client_ip(request))
    p.status = body.status
    p.dates = {} if body.status == "not_sent" else {**p.dates, body.status: today_local(db).isoformat()}
    _touch(db, p.job)
    db.commit()
    return paper_view(p)
