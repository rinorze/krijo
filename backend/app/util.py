"""Small shared helpers: time zones, money, slugs, invoice totals."""

import re
import unicodedata
from datetime import date, datetime
from decimal import ROUND_HALF_UP, Decimal
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.orm import Session

from .db import utcnow
from .models import Invoice, Subscription
from .site_settings import get_setting

CENT = Decimal("0.01")


def local_tz(db: Session) -> ZoneInfo:
    return ZoneInfo(get_setting(db, "money")["timezone"])


def today_local(db: Session) -> date:
    return utcnow().astimezone(local_tz(db)).date()


def iso(dt: datetime | date | None) -> str | None:
    return dt.isoformat() if dt else None


_TITLES = {"dr", "prof", "z", "znj", "zj", "zonja", "zoti", "ing", "av", "mr", "mrs", "ms"}


def is_placeholder(value: object) -> bool:
    """Settings ship with "[BANKA · IBAN]"-style placeholders; those are never shown to clients."""
    v = str(value or "").strip()
    return not v or bool(re.search(r"\[[^\]]+\]", v))


def first_name(name: str | None) -> str:
    """The word to greet someone by: "Dr. Blerta Hoxha" -> "Blerta". Empty if there is none."""
    words = (name or "").split()
    while len(words) > 1 and words[0].rstrip(".").lower() in _TITLES:
        words = words[1:]
    return words[0].rstrip(".,") if words else ""


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text.lower())
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    text = re.sub(r"[^a-z0-9]+", "-", text).strip("-")
    return text[:80] or "klient"


def unique_slug(db: Session, model, base: str) -> str:
    slug, n = base, 2
    while db.scalar(select(model.id).where(model.slug == slug)) is not None:
        slug, n = f"{base}-{n}", n + 1
    return slug


def to_eur(amount: Decimal | float | int, currency: str, fx: dict) -> Decimal:
    rate = Decimal(str(fx.get(currency, 1) or 1))
    return (Decimal(str(amount)) / rate).quantize(Decimal("1"), rounding=ROUND_HALF_UP)


def invoice_totals(inv: Invoice) -> dict:
    subtotal = sum((Decimal(i.qty) * Decimal(i.unit_price) for i in inv.items), Decimal("0"))
    discount = (subtotal * Decimal(inv.discount_pct or 0) / 100).quantize(CENT, rounding=ROUND_HALF_UP)
    net = subtotal - discount
    vat = (net * Decimal(inv.vat_rate or 0) / 100).quantize(CENT, rounding=ROUND_HALF_UP)
    return {
        "subtotal": subtotal.quantize(CENT),
        "discount": discount,
        "vat": vat,
        "total": (net + vat).quantize(CENT),
    }


def invoice_status(inv: Invoice, today: date) -> str:
    if inv.status == "sent" and inv.due_date < today:
        return "overdue"
    return inv.status


def money_label(amount: Decimal | int | float, currency: str) -> str:
    v = Decimal(str(amount))
    whole = v == v.to_integral_value()
    num = f"{v:,.0f}" if whole else f"{v:,.2f}"
    num = num.replace(",", "X").replace(".", ",").replace("X", ".")  # 1.234,50 style
    if currency == "EUR":
        return "€" + num
    if currency == "ALL":
        return num + " L"
    if currency == "MKD":
        return num + " ден"
    return f"{num} {currency}"


def mrr_on(db: Session, day: date) -> int:
    subs = db.scalars(
        select(Subscription).where(
            Subscription.start_date <= day,
            (Subscription.end_date.is_(None)) | (Subscription.end_date >= day),
        )
    )
    return sum(s.monthly_eur for s in subs)
