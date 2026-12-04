"""Emails sent by the app: owner notifications and messages to leads and clients."""

import logging
import re
from datetime import datetime

from sqlalchemy.orm import Session

from . import emails as E
from . import push
from .config import get_settings
from .db import SessionLocal
from .models import Client, Invoice, Lead
from .security import audit
from .site_settings import get_setting
from .util import first_name, invoice_totals, is_placeholder, local_tz, money_label

log = logging.getLogger("krijo.notify")


def _send(what: str, ref: str, *args, **kw) -> bool:
    """Send an email and write one line to the activity log (DASH-027): which email, a reference, and whether it went.
    Never the address or the subject: a portal sign-in code is in its subject. The line is written in its own session,
    so it stays even if the request that sent the email fails later."""
    ok = bool(E.send_email(*args, **kw))
    try:
        with SessionLocal() as s:
            audit(s, "system", "email.sent" if ok else "email.failed", what + (f" · {ref}" if ref else ""), level="info" if ok else "warn")
            s.commit()
    except Exception:  # the email itself matters more than its log line; the error still goes to the server log
        log.exception("could not write the email log line for %s", what)
    return ok


SQ_DAYS = ["e hënë", "e martë", "e mërkurë", "e enjte", "e premte", "e shtunë", "e diel"]
SQ_MONTHS = ["janar", "shkurt", "mars", "prill", "maj", "qershor", "korrik", "gusht", "shtator", "tetor", "nëntor", "dhjetor"]


def sq_datetime(db: Session, dt: datetime) -> str:
    loc = dt.astimezone(local_tz(db))
    return f"{SQ_DAYS[loc.weekday()].capitalize()}, {loc.day} {SQ_MONTHS[loc.month - 1]}, {loc:%H:%M}"


def _owner_email(db: Session) -> str:
    return get_settings().notify_email or get_setting(db, "business")["email"]


def _wants(db: Session, event: str) -> bool:
    return bool(get_setting(db, "notifications").get(event, True))


def owner(db: Session, event: str, subject: str, title: str, body: str, link_path: str = "/admin") -> None:
    if not _wants(db, event):
        return
    site = get_settings().site_url
    _send(f"Alert to you ({event})", "", _owner_email(db), subject, title, body + E.button("Hape në panel", site + link_path))
    push.send(db, subject, push.plain(body), link_path, tag=event)


# ---------------------------------------------------------------- leads


def new_lead(db: Session, lead: Lead) -> None:
    pairs = [
        ("Burimi", lead.source),
        ("Biznesi", lead.business),
        ("Kontakti", lead.contact_name),
        ("Email", lead.email),
        ("Telefoni", lead.phone),
        ("Shërbimi", lead.service),
        ("Buxheti", lead.budget),
        ("Afati", lead.timeline),
        ("Uebfaqja", lead.website),
        ("Mesazhi", lead.message[:600]),
        ("Preferon", (lead.details or {}).get("contact_pref", "")),
        *((lead.details or {}).get("answers") or {}).items(),
    ]
    owner(db, "lead", f"Lead i ri: {lead.business or lead.contact_name}", "Lead i ri nga faqja", E.rows(pairs), "/admin/leads")
    if lead.email:
        first = first_name(lead.contact_name) or "ju"
        if lead.kind == "audit":
            body = E.p(f"Faleminderit, {first}. E morëm kërkesën për auditim falas.") + E.p(
                "Ju dërgojmë me email 5 gjëra konkrete që do t'i përmirësonim, pa asnjë detyrim."
            )
        elif lead.kind == "estimate":
            body = E.p(f"Faleminderit, {first}. E morëm vlerësimin tuaj.") + E.p(
                "E shohim bashkë me nevojat tuaja dhe ju kthejmë një ofertë fikse me shkrim."
            )
        else:
            body = E.p(f"Faleminderit, {first}. E morëm kërkesën tuaj.") + E.p(
                "E lexojmë personalisht dhe ju shkruajmë në mënyrën që zgjodhët, në ditë pune."
            )
            wa = re.sub(r"\D", "", str(get_setting(db, "business").get("whatsapp") or ""))
            if wa and not is_placeholder(get_setting(db, "business").get("whatsapp")):
                body += E.p("Nëse doni përgjigje më shpejt, na shkruani në WhatsApp:") + E.button("Shkruani në WhatsApp", f"https://wa.me/{wa}")
        _send("Thank-you email to a new enquiry", f"lead #{lead.id}", lead.email, "E morëm kërkesën tuaj · Krijo Studio", "Faleminderit për kërkesën", body, reply_to=_owner_email(db))


# ---------------------------------------------------------------- portal and invoices


def _hello(name: str | None) -> str:
    """"Përshëndetje Blerta" or just "Përshëndetje" when there is no name."""
    first = first_name(name)
    return f"Përshëndetje {first}" if first else "Përshëndetje"


def portal_code(email: str, code: str) -> bool:
    body = E.p("Kodi juaj për t'u futur në portalin e klientit:") + (
        f'<p style="font-size:30px;font-weight:700;letter-spacing:0.2em;margin:8px 0 16px">{code}</p>'
    ) + E.p("Kodi vlen 10 minuta. Nëse nuk e kërkuat ju, mund ta injoroni këtë email.")
    return _send("Portal sign-in code", "", email, f"Kodi juaj: {code}", "Hyrja në portal", body)


def portal_invite(db: Session, client: Client, email: str, name: str) -> bool:
    site = get_settings().site_url
    if not name and email.lower() == (client.email or "").lower():
        name = client.contact_name
    body = E.p(f"{_hello(name)}, portali i projektit tuaj me Krijo Studio është gati.") + E.p(
        "Aty shihni progresin, miratoni dizajnet, ngarkoni skedarë dhe na shkruani. Hyni me emailin tuaj, pa fjalëkalim: "
        "ju dërgojmë një kod çdo herë."
    ) + E.button("Hap portalin", site + "/portal")
    return _send("Portal invite", client.name, email, f"Portali i {client.name} është gati", "Mirë se vini në portal", body, reply_to=_owner_email(db))


def client_update(db: Session, client: Client, subject: str, title: str, text: str) -> None:
    if not client.portal_email_updates:
        return
    to = [u.email for u in client.users] or ([client.email] if client.email else [])
    if not to:
        return
    body = E.p(text) + E.button("Hap portalin", get_settings().site_url + "/portal")
    _send("Update to a client", client.name, to, subject, title, body, reply_to=_owner_email(db))


def invoice_email(db: Session, inv: Invoice, *, reminder: bool = False) -> bool:
    client = inv.client
    to = [u.email for u in client.users] or ([client.email] if client.email else [])
    if not to:
        return False
    t = invoice_totals(inv)
    due = f"{inv.due_date.day} {SQ_MONTHS[inv.due_date.month - 1]} {inv.due_date.year}"
    bank = get_setting(db, "business").get("bank", "")
    rows = [("Numri", inv.number), ("Shuma", money_label(t["total"], inv.currency)), ("Afati", due)]
    if not is_placeholder(bank):
        rows.append(("Pagesa", bank))
    intro = (
        f"Ju kujtojmë me mirësjellje faturën {inv.number}, me afat {due}."
        if reminder
        else f"Ju dërgojmë faturën {inv.number} për {inv.title or 'projektin tuaj'}."
    )
    body = E.p(intro) + E.rows(rows)
    if client.portal_show_invoices and client.users:
        body += E.button("Shiko faturën në portal", get_settings().site_url + "/portal")
    subject = f"Kujtesë: fatura {inv.number}" if reminder else f"Fatura {inv.number} nga Krijo Studio"
    return _send("Invoice reminder" if reminder else "Invoice", inv.number, to, subject, "Kujtesë për faturën" if reminder else "Fatura juaj", body, reply_to=_owner_email(db))


# ---------------------------------------------------------------- site chat


def chat_owner(db: Session, conv, why: str) -> None:
    """The owner hears when a chat visitor asks for a person, or writes again after the owner took over."""
    who = conv.contact_name or f"Vizitor #{conv.id}"
    last = next((m.get("content", "") for m in reversed(conv.messages or []) if m.get("role") == "user"), "")
    if why == "contact":
        subject, title = f"Bisedë: {who} kërkon një person", "Dikush kërkon një person në bisedë"
    else:
        subject, title = f"Mesazh i ri në bisedë: {who}", "Mesazh i ri në bisedë"
    body = E.rows([("Kush", who), ("Email", conv.contact_email), ("WhatsApp / telefon", conv.contact_phone), ("Faqja", conv.page), ("Mesazhi i fundit", last[:600])])
    owner(db, "chat", subject, title, body, f"/admin/chats?id={conv.id}")


def chat_visitor(db: Session, conv) -> bool:
    """Email the visitor the owner's replies they haven't seen, with a link that reopens the chat."""
    if not conv.contact_email:
        return False
    seen = conv.last_seen_at

    def unseen_by_visitor(m: dict) -> bool:
        if m.get("role") != "owner" or not m.get("at"):
            return False
        return seen is None or datetime.fromisoformat(m["at"]) > seen

    unseen = [m.get("content", "") for m in conv.messages or [] if unseen_by_visitor(m)]
    if not unseen:
        return False
    first = first_name(conv.contact_name)
    body = E.p(f"Përshëndetje{' ' + first if first else ''}, ju shkruajmë nga biseda në krijo.studio:")
    body += "".join(E.p(t) for t in unseen)
    body += E.button("Vazhdoni bisedën", f"{get_settings().site_url}/?chat={conv.token}")
    sent = _send("Your chat reply by email", f"chat #{conv.id}", conv.contact_email, "Përgjigje nga Krijo Studio", "Përgjigje nga Krijo Studio", body, reply_to=_owner_email(db))
    return bool(sent)
