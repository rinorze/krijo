"""Admin: invoices in EUR, ALL or MKD, numbered from Settings (KRJ-2026-0020 style)."""

from datetime import date, timedelta
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import notify
from ..config import get_settings
from ..db import get_db, utcnow
from ..deps import current_admin, require_csrf_header
from ..models import AdminUser, Client, ClientActivity, Invoice, InvoiceItem
from ..security import audit, client_ip
from ..site_settings import get_setting, lock_setting
from ..util import money_label, today_local
from ..views import invoice_view

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_csrf_header), Depends(current_admin)])


def _404():
    raise HTTPException(404, "Not found.")


def next_invoice_number(db: Session) -> str:
    row = lock_setting(db, "billing")
    val = dict(row.value)
    n = int(val.get("next_number", 1))
    prefix = str(val.get("prefix", "KRJ-"))
    while db.scalar(select(Invoice.id).where(Invoice.number == f"{prefix}{n:04d}")) is not None:
        n += 1
    val["next_number"] = n + 1
    row.value = val
    return f"{prefix}{n:04d}"


@router.get("/invoices")
def list_invoices(status: str | None = Query(default=None, pattern="^(draft|sent|overdue|paid|void)$"), db: Session = Depends(get_db)):
    today = today_local(db)
    fx = get_setting(db, "money")["fx"]
    rows = [invoice_view(db, i, today, fx) for i in db.scalars(select(Invoice).order_by(Invoice.issue_date.desc(), Invoice.id.desc()))]
    month = today.replace(day=1).isoformat()
    paid_month = [r for r in rows if r["status"] == "paid" and (r["paid_at"] or "") >= month]
    sent = [r for r in rows if r["status"] == "sent"]
    overdue = [r for r in rows if r["status"] == "overdue"]
    kpis = {
        "paid_month_eur": sum(r["total_eur"] for r in paid_month),
        "paid_month_count": len(paid_month),
        "outstanding_eur": sum(r["total_eur"] for r in sent),
        "outstanding_count": len(sent),
        "overdue_eur": sum(r["total_eur"] for r in overdue),
        "overdue_count": len(overdue),
    }
    if status:
        rows = [r for r in rows if r["status"] == status]
    return {"kpis": kpis, "items": rows}


class ItemIn(BaseModel):
    description: str = Field(min_length=1, max_length=300)
    qty: Decimal = Field(default=Decimal("1"), gt=0, le=10000)
    unit_price: Decimal = Field(ge=0, le=100_000_000)


class InvoiceIn(BaseModel):
    client_id: int
    project_id: int | None = None
    title: str = Field(default="", max_length=160)
    currency: str = Field(default="EUR", pattern="^(EUR|ALL|MKD)$")
    issue_date: date | None = None
    due_date: date | None = None
    vat_rate: Decimal | None = Field(default=None, ge=0, le=50)
    discount_pct: Decimal = Field(default=Decimal("0"), ge=0, le=100)
    notes: str = Field(default="", max_length=4000)
    items: list[ItemIn] = Field(min_length=1, max_length=50)


def _default_vat(db: Session, client: Client) -> Decimal:
    vat = get_setting(db, "billing")["vat"].get(client.country)
    if vat and vat.get("on") and client.vat_registered:
        return Decimal(str(vat["rate"]))
    return Decimal("0")


def _apply(db: Session, inv: Invoice, body: InvoiceIn, client: Client) -> None:
    billing = get_setting(db, "billing")
    issue = body.issue_date or today_local(db)
    inv.client_id = client.id
    inv.project_id = body.project_id
    inv.title = body.title.strip()
    inv.currency = body.currency
    inv.issue_date = issue
    inv.due_date = body.due_date or issue + timedelta(days=int(billing["terms_days"]))
    inv.vat_rate = body.vat_rate if body.vat_rate is not None else _default_vat(db, client)
    inv.discount_pct = body.discount_pct
    inv.notes = body.notes
    inv.items = [InvoiceItem(position=i, description=it.description.strip(), qty=it.qty, unit_price=it.unit_price) for i, it in enumerate(body.items)]


@router.post("/invoices")
def create_invoice(body: InvoiceIn, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    client = db.get(Client, body.client_id) or _404()
    inv = Invoice(number=next_invoice_number(db), status="draft", issue_date=today_local(db), due_date=today_local(db))
    _apply(db, inv, body, client)
    db.add(inv)
    audit(db, f"admin:{admin.id}", "invoice.create", f"Created invoice {inv.number} for {client.name}", ip=client_ip(request))
    db.commit()
    return invoice_view(db, inv)


@router.get("/invoices/{invoice_id}")
def get_invoice(invoice_id: int, db: Session = Depends(get_db)):
    inv = db.get(Invoice, invoice_id) or _404()
    c = inv.client
    return {
        "invoice": invoice_view(db, inv),
        "business": get_setting(db, "business"),
        "client": {"name": c.name, "city": c.city, "country": c.country, "contact_name": c.contact_name, "email": c.email, "language": c.language},
    }


@router.put("/invoices/{invoice_id}")
def update_invoice(invoice_id: int, body: InvoiceIn, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    inv = db.get(Invoice, invoice_id) or _404()
    if inv.status in ("paid", "void"):
        raise HTTPException(409, "Paid or void invoices can't be edited.")
    client = db.get(Client, body.client_id) or _404()
    _apply(db, inv, body, client)
    audit(db, f"admin:{admin.id}", "invoice.update", f"Edited invoice {inv.number}", ip=client_ip(request))
    db.commit()
    return invoice_view(db, inv)


def _require_invoices() -> None:
    if not get_settings().invoices_enabled:
        raise HTTPException(409, "Invoices are switched off until the business is registered (INVOICES_ENABLED).")


@router.post("/invoices/{invoice_id}/send")
def send_invoice(invoice_id: int, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    _require_invoices()
    inv = db.get(Invoice, invoice_id) or _404()
    if inv.status not in ("draft", "sent"):
        raise HTTPException(409, "Only draft invoices can be sent.")
    inv.status = "sent"
    inv.sent_at = utcnow()
    db.add(ClientActivity(client_id=inv.client_id, text=f"Invoice {inv.number} sent"))
    audit(db, f"admin:{admin.id}", "invoice.send", f"Sent invoice {inv.number} to {inv.client.name}", ip=client_ip(request))
    db.commit()
    emailed = notify.invoice_email(db, inv)
    return {**invoice_view(db, inv), "emailed": emailed}


@router.post("/invoices/{invoice_id}/remind")
def remind_invoice(invoice_id: int, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    _require_invoices()
    inv = db.get(Invoice, invoice_id) or _404()
    if inv.status != "sent":
        raise HTTPException(409, "Only unpaid invoices get reminders.")
    if not notify.invoice_email(db, inv, reminder=True):
        raise HTTPException(400, "This client has no email address.")
    inv.reminded_at = utcnow()
    audit(db, f"admin:{admin.id}", "invoice.remind", f"Sent a reminder for {inv.number}", ip=client_ip(request))
    db.commit()
    return invoice_view(db, inv)


@router.post("/invoices/{invoice_id}/paid")
def mark_paid(invoice_id: int, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    inv = db.get(Invoice, invoice_id) or _404()
    if inv.status not in ("sent", "draft"):
        raise HTTPException(409, "This invoice can't be marked paid.")
    inv.status = "paid"
    inv.paid_at = utcnow()
    view = invoice_view(db, inv)
    db.add(ClientActivity(client_id=inv.client_id, text=f"Invoice {inv.number} paid"))
    audit(db, f"admin:{admin.id}", "invoice.paid", f"Marked invoice {inv.number} as paid", ip=client_ip(request))
    db.commit()
    notify.owner(db, "paid", f"Paguar: {inv.number}", "Fatura u pagua", notify.E.rows([("Fatura", inv.number), ("Klienti", inv.client.name), ("Shuma", money_label(view["total"], inv.currency))]), "/admin/invoices")
    return invoice_view(db, inv)


@router.post("/invoices/{invoice_id}/void")
def void_invoice(invoice_id: int, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    inv = db.get(Invoice, invoice_id) or _404()
    if inv.status == "paid":
        raise HTTPException(409, "Paid invoices can't be voided.")
    inv.status = "void"
    audit(db, f"admin:{admin.id}", "invoice.void", f"Voided invoice {inv.number}", ip=client_ip(request))
    db.commit()
    return invoice_view(db, inv)

