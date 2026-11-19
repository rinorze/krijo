"""Turn database rows into the JSON the frontend reads. Kept in one place so admin and portal agree."""

from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import (
    Approval,
    Booking,
    Client,
    ClientActivity,
    FileItem,
    Invoice,
    Lead,
    Message,
    Project,
    ProjectTemplate,
)
from .site_settings import get_setting
from .util import invoice_status, invoice_totals, iso, to_eur, today_local


def lead_view(l: Lead) -> dict:
    return {
        "id": l.id,
        "created_at": iso(l.created_at),
        "stage": l.stage,
        "source": l.source,
        "kind": l.kind,
        "business": l.business,
        "contact_name": l.contact_name,
        "email": l.email,
        "phone": l.phone,
        "city": l.city,
        "country": l.country,
        "service": l.service,
        "value_eur": l.value_eur,
        "budget": l.budget,
        "timeline": l.timeline,
        "website": l.website,
        "message": l.message,
        "details": l.details or {},
        "notes": l.notes,
        "client_id": l.client_id,
    }


def lead_detail(l: Lead) -> dict:
    d = lead_view(l)
    d["activity"] = [{"at": iso(a.at), "text": a.text} for a in l.activity]
    return d


def booking_view(b: Booking) -> dict:
    return {
        "id": b.id,
        "starts_at": iso(b.starts_at),
        "ends_at": iso(b.ends_at),
        "title": b.title,
        "business": b.business,
        "contact_name": b.contact_name,
        "email": b.email,
        "phone": b.phone,
        "channel": b.channel,
        "source": b.source,
        "status": b.status,
        "notes": b.notes,
        "meeting_url": b.meeting_url,
        "lead_id": b.lead_id,
        "client_id": b.client_id,
        "followup_sent": b.followup_sent_at is not None,
    }


def client_view(db: Session, c: Client, today: date) -> dict:
    mrr = sum(s.monthly_eur for s in c.subscriptions if s.start_date <= today and (s.end_date is None or s.end_date >= today))
    return {
        "id": c.id,
        "name": c.name,
        "slug": c.slug,
        "city": c.city,
        "country": c.country,
        "contact_name": c.contact_name,
        "email": c.email,
        "phone": c.phone,
        "services": c.services,
        "status": c.status,
        "since": iso(c.since),
        "notes": c.notes,
        "vat_registered": c.vat_registered,
        "language": c.language,
        "color": c.color,
        "mrr": mrr,
        "subscriptions": [
            {"id": s.id, "name": s.name, "monthly_eur": s.monthly_eur, "start_date": iso(s.start_date), "end_date": iso(s.end_date)}
            for s in c.subscriptions
        ],
        "users": [{"id": u.id, "email": u.email, "name": u.name, "last_login_at": iso(u.last_login_at), "last_seen_at": iso(u.last_seen_at)} for u in c.users],
        "portal": {
            "enabled": c.portal_enabled,
            "show_invoices": c.portal_show_invoices,
            "allow_uploads": c.portal_allow_uploads,
            "approvals": c.portal_approvals,
            "email_updates": c.portal_email_updates,
        },
    }


def project_progress(p: Project) -> dict:
    total = sum(len(ph.tasks) for ph in p.phases)
    done = sum(1 for ph in p.phases for t in ph.tasks if t.done)
    current = 0
    for i, ph in enumerate(p.phases):
        if any(not t.done for t in ph.tasks):
            current = i
            break
    else:
        current = len(p.phases)  # everything done
    return {"total": total, "done": done, "pct": round(done * 100 / total) if total else 0, "current_phase": current}


def project_view(p: Project) -> dict:
    prog = project_progress(p)
    phase_name = p.phases[prog["current_phase"]].name_en if prog["current_phase"] < len(p.phases) else "Done"
    return {
        "id": p.id,
        "client_id": p.client_id,
        "client_name": p.client.name if p.client else "",
        "name": p.name,
        "template_name": p.template_name,
        "status": p.status,
        "stage": "Client review" if p.status == "client_review" else ("Done" if p.status == "done" else ("Paused" if p.status == "paused" else phase_name)),
        "start_date": iso(p.start_date),
        "due_date": iso(p.due_date),
        "value_eur": p.value_eur,
        "currency": p.currency,
        "description": p.description,
        "progress": prog,
    }


def project_detail(db: Session, p: Project) -> dict:
    d = project_view(p)
    d["phases"] = [
        {
            "id": ph.id,
            "name_en": ph.name_en,
            "name_sq": ph.name_sq,
            "tasks": [{"id": t.id, "title": t.title, "done": t.done} for t in ph.tasks],
        }
        for ph in p.phases
    ]
    d["approvals"] = [approval_view(a) for a in db.scalars(select(Approval).where(Approval.project_id == p.id).order_by(Approval.created_at.desc()))]
    return d


def approval_view(a: Approval) -> dict:
    return {
        "id": a.id,
        "project_id": a.project_id,
        "title": a.title,
        "description": a.description,
        "link": a.link,
        "status": a.status,
        "comment": a.comment,
        "created_at": iso(a.created_at),
        "decided_at": iso(a.decided_at),
        "decided_by": a.decided_by,
    }


def invoice_view(db: Session, inv: Invoice, today: date | None = None, fx: dict | None = None) -> dict:
    today = today or today_local(db)
    fx = fx or get_setting(db, "money")["fx"]
    t = invoice_totals(inv)
    return {
        "id": inv.id,
        "number": inv.number,
        "client_id": inv.client_id,
        "client_name": inv.client.name if inv.client else "",
        "project_id": inv.project_id,
        "title": inv.title,
        "currency": inv.currency,
        "issue_date": iso(inv.issue_date),
        "due_date": iso(inv.due_date),
        "status": invoice_status(inv, today),
        "vat_rate": float(inv.vat_rate or 0),
        "discount_pct": float(inv.discount_pct or 0),
        "notes": inv.notes,
        "sent_at": iso(inv.sent_at),
        "paid_at": iso(inv.paid_at),
        "reminded_at": iso(inv.reminded_at),
        "subtotal": float(t["subtotal"]),
        "discount": float(t["discount"]),
        "vat": float(t["vat"]),
        "total": float(t["total"]),
        "total_eur": int(to_eur(t["total"], inv.currency, fx)),
        "items": [
            {"id": i.id, "description": i.description, "qty": float(i.qty), "unit_price": float(i.unit_price)}
            for i in inv.items
        ],
    }


def template_view(t: ProjectTemplate) -> dict:
    return {
        "id": t.id,
        "name": t.name,
        "category": t.category,
        "price_eur": t.price_eur,
        "monthly_eur": t.monthly_eur,
        "days": t.days,
        "phases": t.phases,
        "task_count": sum(len(ph.get("tasks", [])) for ph in t.phases or []),
        "used_count": t.used_count,
        "active": t.active,
    }


def file_view(f: FileItem, base: str) -> dict:
    return {
        "id": f.id,
        "name": f.name,
        "size": f.size,
        "content_type": f.content_type,
        "uploaded_by": f.uploaded_by,
        "uploader_name": f.uploader_name,
        "created_at": iso(f.created_at),
        "project_id": f.project_id,
        "url": f"{base}/files/{f.id}",
    }


def message_view(m: Message) -> dict:
    return {"id": m.id, "sender": m.sender, "author_name": m.author_name, "body": m.body, "created_at": iso(m.created_at), "read_at": iso(m.read_at)}


def portal_view(db: Session, c: Client, *, file_base: str, for_admin: bool = False) -> dict:
    """Everything a client sees in the portal. The admin preview uses the same data."""
    today = today_local(db)
    projects = list(db.scalars(select(Project).where(Project.client_id == c.id, Project.status != "done").order_by(Project.created_at.desc())))
    if not projects:
        projects = list(db.scalars(select(Project).where(Project.client_id == c.id).order_by(Project.created_at.desc()).limit(1)))
    proj = []
    for p in projects:
        prog = project_progress(p)
        proj.append(
            {
                "id": p.id,
                "name": p.name,
                "due_date": iso(p.due_date),
                "status": p.status,
                "pct": prog["pct"],
                "current_phase": prog["current_phase"],
                "phases": [ph.name_sq for ph in p.phases],
            }
        )
    project_ids = [p.id for p in projects]
    approvals = []
    if c.portal_approvals and project_ids:
        approvals = [approval_view(a) for a in db.scalars(select(Approval).where(Approval.project_id.in_(project_ids)).order_by(Approval.created_at.desc()).limit(20))]
    files = [file_view(f, file_base) for f in db.scalars(select(FileItem).where(FileItem.client_id == c.id).order_by(FileItem.created_at.desc()).limit(50))]
    invoices = []
    if c.portal_show_invoices or for_admin:
        fx = get_setting(db, "money")["fx"]
        rows = db.scalars(select(Invoice).where(Invoice.client_id == c.id, Invoice.status.in_(["sent", "paid"])).order_by(Invoice.issue_date.desc()))
        invoices = [invoice_view(db, i, today, fx) for i in rows]
    messages = [message_view(m) for m in db.scalars(select(Message).where(Message.client_id == c.id).order_by(Message.created_at.desc()).limit(50))][::-1]
    out = {
        "client": {"id": c.id, "name": c.name, "slug": c.slug, "color": c.color, "contact_name": c.contact_name},
        "projects": proj,
        "approvals": approvals,
        "files": files,
        "invoices": invoices,
        "messages": messages,
        "settings": {"show_invoices": c.portal_show_invoices, "allow_uploads": c.portal_allow_uploads, "approvals": c.portal_approvals},
    }
    if for_admin:
        out["activity"] = [
            {"at": iso(a.at), "text": a.text}
            for a in db.scalars(select(ClientActivity).where(ClientActivity.client_id == c.id).order_by(ClientActivity.at.desc()).limit(20))
        ]
        last = max((u.last_seen_at for u in c.users if u.last_seen_at), default=None)
        out["last_seen_at"] = iso(last)
    return out

