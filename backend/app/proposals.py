"""DASH-020: offer totals, numbers and the Albanian offer text (docs/business/proposal-sq.md).

Totals: the one-off lines, plus the rush fee on the package price only (proposal-sq.md: "+30% e çmimit të paketës"),
minus an optional discount (founding offer, NGO). Monthly plans are listed apart and never in the one-off total.
50/50: the first half rounds up, so the two halves always add up to the total.
"""

import math
from datetime import date

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import price_list
from .models import Proposal
from .util import iso


def _half_up(x: float) -> int:
    return math.floor(x + 0.5)  # like Math.round on the site; Python's round() would round 2.5 down to 2


def totals(p: Proposal) -> dict:
    one_off = sum(i.qty * i.unit_eur for i in p.items if not i.monthly)
    package = sum(i.qty * i.unit_eur for i in p.items if i.package and not i.monthly)
    rush = _half_up(package * price_list.rush_pct() / 100) if p.rush else 0
    discount = _half_up((one_off + rush) * p.discount_pct / 100)
    total = one_off + rush - discount
    first = math.ceil(total / 2)
    return {
        "one_off": one_off,
        "rush": rush,
        "discount": discount,
        "total": total,
        "first_half": first,
        "second_half": total - first,
        "monthly": sum(i.qty * i.unit_eur for i in p.items if i.monthly),
    }


def next_number(db: Session, today: date) -> str:
    prefix = f"KRIJO-OF-{today.year}-"
    last = db.scalar(select(func.max(Proposal.number)).where(Proposal.number.like(prefix + "%")))
    n = int(last.rsplit("-", 1)[1]) + 1 if last else 1
    return f"{prefix}{n:03d}"


def view(p: Proposal) -> dict:
    return {
        "id": p.id,
        "created_at": iso(p.created_at),
        "number": p.number,
        "lead_id": p.lead_id,
        "client_id": p.client_id,
        "title": p.title,
        "status": p.status,
        "understood": p.understood,
        "days": p.days,
        "rush": p.rush,
        "discount_pct": p.discount_pct,
        "discount_label": p.discount_label,
        "valid_until": iso(p.valid_until),
        "sent_at": iso(p.sent_at),
        "accepted_at": iso(p.accepted_at),
        "declined_at": iso(p.declined_at),
        "project_id": p.project_id,
        "items": [
            {"key": i.key, "name": i.name, "qty": i.qty, "unit_eur": i.unit_eur, "per": i.per, "package": i.package, "monthly": i.monthly}
            for i in p.items
        ],
        "totals": totals(p),
    }


def _eur(n: int) -> str:
    return f"{n:,}".replace(",", ".") + " €"


def _date(d: date | None) -> str:
    return d.strftime("%d.%m.%Y") if d else "[DD.MM.VVVV]"


def text(p: Proposal, business: str, city: str, contact: str, today: date) -> str:
    """The offer as plain text in Albanian, in the order of proposal-sq.md. Paste it into the offer document or a message."""
    t = totals(p)
    one = [i for i in p.items if not i.monthly]
    monthly = [i for i in p.items if i.monthly]
    rows = []
    for i in one:
        label = i.name + (f" ({i.qty} {i.per})" if i.per else f" × {i.qty}" if i.qty != 1 else "")
        rows.append(f"- {label}: {_eur(i.qty * i.unit_eur)}")
    if t["rush"]:
        rows.append(f"- Afat i shpejtuar (+{price_list.rush_pct()}% e çmimit të paketës): {_eur(t['rush'])}")
    if t["discount"]:
        rows.append(f"- {p.discount_label or 'Zbritje'} (−{p.discount_pct}%): −{_eur(t['discount'])}")
    out = [
        f"Ofertë: {p.title}",
        "",
        f"Oferta nr.: {p.number}",
        f"Data: {_date(today)}",
        f"Vlen deri: {_date(p.valid_until)}",
        f"Për: {business}" + (f", {city}" if city else ""),
    ]
    if contact:
        out.append(f"Kontakti: {contact}")
    out += ["Nga: Krijo Studio · info@krijo.studio · krijo.studio", ""]
    if p.understood.strip():
        out += ["Çfarë kuptuam", p.understood.strip(), "Nëse diçka nuk është e saktë, na shkruani dhe e rregullojmë ofertën.", ""]
    out += ["Çmimi", *rows, f"Totali: {_eur(t['total'])}", "Çmimi është fiks për përmbajtjen e kësaj oferte. Ndryshimet jashtë saj i ofertojmë me shkrim para se t'i fillojmë.", ""]
    if monthly:
        out += ["Planet mujore (opsionale, pas lansimit)", *[f"- {i.name}: {_eur(i.qty * i.unit_eur)} / muaj" for i in monthly], ""]
    if p.days:
        out += [f"Afati: {p.days} ditë pune nga dita kur arrijnë paradhënia dhe materialet. Çdo vonesë në materiale ose miratime e shtyn afatin për aq ditë.", ""]
    out += [
        "Pagesa",
        f"- 50% paradhënie: {_eur(t['first_half'])}, pas nënshkrimit të marrëveshjes, para se të fillojë puna.",
        f"- 50% para lansimit: {_eur(t['second_half'])}, pasi të miratoni versionin final.",
        "- Mënyrën e pagesës e konfirmojmë me shkrim para fillimit. Nuk ofrojmë këste.",
        "",
        "Vlefshmëria dhe pranimi",
        f"Oferta vlen deri më {_date(p.valid_until)}. Për ta pranuar, na shkruani: \"E pranoj ofertën nr. {p.number}\". "
        "Ju dërgojmë marrëveshjen për nënshkrim dhe kërkesën për pagesë për 50% të parë. "
        "Oferta bëhet e detyrueshme vetëm pasi të nënshkruajmë të dy marrëveshjen.",
        "",
        "Krijo Studio",
    ]
    return "\n".join(out)
