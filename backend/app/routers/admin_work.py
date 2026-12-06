"""Admin: projects (phases, tasks, approvals), templates, files, messages and the client portal preview."""

from datetime import date, timedelta

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import Response as RawResponse
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import notify, storage
from ..config import get_settings
from ..db import get_db, utcnow
from ..deps import current_admin, require_csrf_header
from ..models import (
    AdminUser,
    Approval,
    Client,
    ClientActivity,
    FileItem,
    Message,
    Project,
    ProjectPhase,
    ProjectTask,
    ProjectTemplate,
    Subscription,
)
from ..security import audit, client_ip
from ..site_settings import get_setting, lock_setting
from ..views import approval_view, file_view, message_view, portal_view, project_detail, project_view, template_view

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_csrf_header), Depends(current_admin)])

FILE_BASE = "/api/admin"


def _404():
    raise HTTPException(404, "Not found.")


def _actor(admin: AdminUser) -> str:
    return f"admin:{admin.id}"


# ---------------------------------------------------------------- templates


@router.get("/templates")
def list_templates(db: Session = Depends(get_db)):
    return [template_view(t) for t in db.scalars(select(ProjectTemplate).where(ProjectTemplate.active.is_(True)).order_by(ProjectTemplate.position, ProjectTemplate.id))]


class PhaseIn(BaseModel):
    en: str = Field(min_length=1, max_length=80)
    sq: str = Field(min_length=1, max_length=80)
    tasks: list[str] = Field(default_factory=list, max_length=60)


class TemplateIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    category: str = Field(min_length=1, max_length=40)
    price_eur: int = Field(ge=0, le=1_000_000)
    monthly_eur: int = Field(default=0, ge=0, le=100_000)
    days: int = Field(default=14, ge=1, le=365)
    phases: list[PhaseIn] = Field(default_factory=list, max_length=12)


@router.post("/templates")
def create_template(body: TemplateIn, db: Session = Depends(get_db)):
    t = ProjectTemplate(**body.model_dump(exclude={"phases"}), phases=[p.model_dump() for p in body.phases])
    db.add(t)
    db.commit()
    return template_view(t)


@router.put("/templates/{template_id}")
def update_template(template_id: int, body: TemplateIn, db: Session = Depends(get_db)):
    t = db.get(ProjectTemplate, template_id) or _404()
    for k, v in body.model_dump(exclude={"phases"}).items():
        setattr(t, k, v)
    t.phases = [p.model_dump() for p in body.phases]
    db.commit()
    return template_view(t)


@router.delete("/templates/{template_id}")
def archive_template(template_id: int, db: Session = Depends(get_db)):
    t = db.get(ProjectTemplate, template_id) or _404()
    t.active = False
    db.commit()
    return {"ok": True}


class UseTemplateIn(BaseModel):
    client_id: int
    start_date: date
    currency: str = Field(default="EUR", pattern="^(EUR|ALL|MKD)$")
    founding_offer: bool = False
    name: str | None = Field(default=None, max_length=160)
    add_subscription: bool = False


def _build_project(db: Session, t: ProjectTemplate, client: Client, body: UseTemplateIn) -> Project:
    price = t.price_eur
    if body.founding_offer:
        offer = lock_setting(db, "offer")
        val = dict(offer.value)
        if val.get("used", 0) >= val.get("total", 10):
            raise HTTPException(409, "Every founding spot is used, so the discount can't be applied.")
        price = round(price * (100 - int(val.get("pct", 20))) / 100)
        val["used"] = int(val.get("used", 0)) + 1
        offer.value = val
    p = Project(
        client_id=client.id,
        template_id=t.id,
        name=body.name or t.name,
        template_name=t.name,
        start_date=body.start_date,
        due_date=body.start_date + timedelta(days=t.days),
        value_eur=price,
        currency=body.currency,
        status="active",
    )
    for i, ph in enumerate(t.phases or []):
        phase = ProjectPhase(position=i, name_en=ph.get("en", f"Phase {i + 1}"), name_sq=ph.get("sq", ph.get("en", "")))
        phase.tasks = [ProjectTask(position=j, title=title) for j, title in enumerate(ph.get("tasks", []))]
        p.phases.append(phase)
    db.add(p)
    t.used_count += 1
    if body.add_subscription and t.monthly_eur:
        db.add(Subscription(client_id=client.id, name=t.name, monthly_eur=t.monthly_eur, start_date=p.due_date))
    return p


@router.post("/templates/{template_id}/use")
def use_template(template_id: int, body: UseTemplateIn, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    t = db.get(ProjectTemplate, template_id) or _404()
    client = db.get(Client, body.client_id) or _404()
    p = _build_project(db, t, client, body)
    db.flush()
    db.add(ClientActivity(client_id=client.id, text=f"Project started: {p.name}"))
    audit(db, _actor(admin), "project.create", f"Created project {client.name} · {p.name} from template", ip=client_ip(request))
    db.commit()
    return project_detail(db, p)


# ---------------------------------------------------------------- projects


@router.get("/projects")
def list_projects(include_done: bool = False, db: Session = Depends(get_db)):
    stmt = select(Project).order_by(Project.due_date.is_(None), Project.due_date)
    if not include_done:
        stmt = stmt.where(Project.status != "done")
    return [project_view(p) for p in db.scalars(stmt)]


@router.get("/projects/{project_id}")
def get_project(project_id: int, db: Session = Depends(get_db)):
    return project_detail(db, db.get(Project, project_id) or _404())


class ProjectIn(BaseModel):
    client_id: int
    name: str = Field(min_length=1, max_length=160)
    start_date: date | None = None
    due_date: date | None = None
    value_eur: int = Field(default=0, ge=0, le=1_000_000)
    currency: str = Field(default="EUR", pattern="^(EUR|ALL|MKD)$")
    description: str = Field(default="", max_length=4000)
    next_action: str = Field(default="", max_length=200)
    next_action_on: date | None = None


class ProjectPatch(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=160)
    status: str | None = Field(default=None, pattern="^(active|client_review|paused|done)$")
    start_date: date | None = None
    due_date: date | None = None
    value_eur: int | None = Field(default=None, ge=0, le=1_000_000)
    description: str | None = Field(default=None, max_length=4000)
    next_action: str | None = Field(default=None, max_length=200)
    next_action_on: date | None = None


@router.post("/projects")
def create_project(body: ProjectIn, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    client = db.get(Client, body.client_id) or _404()
    p = Project(**body.model_dump(), template_name="Blank")
    for i, (en, sq) in enumerate([("Brief", "Brief"), ("Design", "Dizajni"), ("Build", "Ndërtimi"), ("Launch", "Lansimi")]):
        p.phases.append(ProjectPhase(position=i, name_en=en, name_sq=sq))
    db.add(p)
    db.flush()
    db.add(ClientActivity(client_id=client.id, text=f"Project started: {p.name}"))
    audit(db, _actor(admin), "project.create", f"Created project {client.name} · {p.name}", ip=client_ip(request))
    db.commit()
    return project_detail(db, p)


@router.patch("/projects/{project_id}")
def patch_project(project_id: int, body: ProjectPatch, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    p = db.get(Project, project_id) or _404()
    ch = body.model_dump(exclude_unset=True)
    for k, v in ch.items():
        setattr(p, k, v)
    if ch.get("status") == "done":
        p.done_at = utcnow()
        db.add(ClientActivity(client_id=p.client_id, text=f"Project finished: {p.name}"))
    audit(db, _actor(admin), "project.update", f"Updated project {p.client.name} · {p.name}", ip=client_ip(request))
    db.commit()
    return project_detail(db, p)


class TaskIn(BaseModel):
    phase_id: int
    title: str = Field(min_length=1, max_length=200)


class TaskPatch(BaseModel):
    title: str | None = Field(default=None, max_length=200)
    done: bool | None = None


@router.post("/project-tasks")
def add_task(body: TaskIn, db: Session = Depends(get_db)):
    ph = db.get(ProjectPhase, body.phase_id) or _404()
    ph.tasks.append(ProjectTask(title=body.title.strip(), position=len(ph.tasks)))
    db.commit()
    return project_detail(db, db.get(Project, ph.project_id))


@router.patch("/project-tasks/{task_id}")
def patch_task(task_id: int, body: TaskPatch, db: Session = Depends(get_db)):
    t = db.get(ProjectTask, task_id) or _404()
    ph = db.get(ProjectPhase, t.phase_id)
    project = db.get(Project, ph.project_id)
    was_phase_done = all(x.done for x in ph.tasks)
    if body.title is not None:
        t.title = body.title.strip()
    if body.done is not None:
        t.done = body.done
        t.done_at = utcnow() if body.done else None
    db.flush()
    if not was_phase_done and ph.tasks and all(x.done for x in ph.tasks):
        db.add(ClientActivity(client_id=project.client_id, text=f"Phase done: {ph.name_en} ({project.name})"))
        notify.client_update(
            db,
            project.client,
            f"{project.name}: faza “{ph.name_sq}” përfundoi",
            f"Faza “{ph.name_sq}” përfundoi",
            f"Sapo përfunduam fazën “{ph.name_sq}” të projektit {project.name}. Progresin e plotë e shihni në portal.",
        )
    db.commit()
    return project_detail(db, project)


@router.delete("/project-tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    t = db.get(ProjectTask, task_id) or _404()
    ph = db.get(ProjectPhase, t.phase_id)
    db.delete(t)
    db.commit()
    return project_detail(db, db.get(Project, ph.project_id))


class ApprovalIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(default="", max_length=300)
    link: str = Field(default="", max_length=500)


@router.post("/projects/{project_id}/approvals")
def request_approval(project_id: int, body: ApprovalIn, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    p = db.get(Project, project_id) or _404()
    if body.link and not body.link.startswith(("https://", "http://")):
        raise HTTPException(422, "Links must start with https://")
    a = Approval(project_id=p.id, **body.model_dump())
    db.add(a)
    p.status = "client_review"
    db.add(ClientActivity(client_id=p.client_id, text=f"Approval requested: {a.title}"))
    audit(db, _actor(admin), "approval.request", f"Asked {p.client.name} to approve “{a.title}”", ip=client_ip(request))
    db.commit()
    notify.client_update(db, p.client, f"Pret miratimin tuaj: {a.title}", "Diçka për ta miratuar", f"Kemi gati “{a.title}” për projektin {p.name}. Shikojeni dhe na tregoni nëse e miratoni ose doni ndryshime.")
    return approval_view(a)


@router.delete("/approvals/{approval_id}")
def delete_approval(approval_id: int, db: Session = Depends(get_db)):
    a = db.get(Approval, approval_id) or _404()
    db.delete(a)
    db.commit()
    return {"ok": True}


# ---------------------------------------------------------------- portal admin


@router.get("/portal/{client_id}")
def portal_preview(client_id: int, db: Session = Depends(get_db)):
    c = db.get(Client, client_id) or _404()
    data = portal_view(db, c, file_base=FILE_BASE, for_admin=True)
    data["users"] = [{"id": u.id, "email": u.email, "name": u.name, "last_seen_at": u.last_seen_at.isoformat() if u.last_seen_at else None} for u in c.users]
    data["portal"] = {
        "enabled": c.portal_enabled,
        "show_invoices": c.portal_show_invoices,
        "allow_uploads": c.portal_allow_uploads,
        "approvals": c.portal_approvals,
        "email_updates": c.portal_email_updates,
    }
    db.execute(Message.__table__.update().where(Message.client_id == c.id, Message.sender == "client", Message.read_at.is_(None)).values(read_at=utcnow()))
    db.commit()
    return data


class MessageIn(BaseModel):
    body: str = Field(min_length=1, max_length=4000)


@router.post("/clients/{client_id}/messages")
def send_message(client_id: int, body: MessageIn, db: Session = Depends(get_db)):
    c = db.get(Client, client_id) or _404()
    m = Message(client_id=c.id, sender="studio", author_name=get_setting(db, "business")["name"], body=body.body.strip())
    db.add(m)
    db.commit()
    notify.client_update(db, c, "Mesazh i ri nga Krijo Studio", "Keni një mesazh të ri", m.body[:1500])
    return message_view(m)


@router.post("/clients/{client_id}/files")
async def upload_file(
    client_id: int,
    file: UploadFile = File(...),
    project_id: int | None = Form(default=None),
    db: Session = Depends(get_db),
):
    c = db.get(Client, client_id) or _404()
    mb = get_settings().max_upload_mb
    try:
        data, ctype = await storage.read_upload(file, mb * 1024 * 1024)
    except storage.UploadRejected as e:
        raise HTTPException(e.status, f"File is over {mb} MB." if e.kind == "size" else "This file type is not allowed.") from None
    kind, key = storage.save(c.id, file.filename or "file", data, ctype)
    f = FileItem(
        client_id=c.id,
        project_id=project_id,
        name=storage.safe_name(file.filename or "file"),
        size=len(data),
        content_type=ctype,
        storage=kind,
        storage_key=key,
        uploaded_by="studio",
        uploader_name="Krijo",
    )
    db.add(f)
    db.add(ClientActivity(client_id=c.id, text=f"Krijo shared {f.name}"))
    db.commit()
    return file_view(f, FILE_BASE)


@router.get("/files/{file_id}")
def download_file(file_id: int, db: Session = Depends(get_db)):
    f = db.get(FileItem, file_id) or _404()
    data = storage.load(f.storage, f.storage_key)
    return RawResponse(data, media_type=f.content_type, headers={"Content-Disposition": storage.content_disposition(f.name), "X-Content-Type-Options": "nosniff"})


@router.delete("/files/{file_id}")
def delete_file(file_id: int, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    f = db.get(FileItem, file_id) or _404()
    try:
        storage.remove(f.storage, f.storage_key)
    except Exception:  # the row goes even if the stored object is already gone
        pass
    audit(db, _actor(admin), "file.delete", f"Deleted file {f.name}", ip=client_ip(request))
    db.delete(f)
    db.commit()
    return {"ok": True}

