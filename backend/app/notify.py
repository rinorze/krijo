"""Emails sent by the app: owner notifications and messages to leads and clients."""

from datetime import datetime

from sqlalchemy.orm import Session

from . import emails as E
from .booking import ics
from .config import get_settings
from .models import Booking, Client, Invoice, Lead
from .site_settings import get_setting
from .util import invoice_totals, local_tz, money_label

SQ_DAYS = ["e hënë", "e martë", "e mërkurë", "e enjte", "e premte", "e shtunë", "e diel"]
SQ_MONTHS = ["janar", "shkurt", "mars", "prill", "maj", "qershor", "korrik", "gusht", "shtator", "tetor", "nëntor", "dhjetor"]
CHANNEL_SQ = {"video": "Video-thirrje", "phone": "Telefonatë", "office": "Takim në zyrë, Prishtinë"}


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
    E.send_email(_owner_email(db), subject, title, body + E.button("Hape në panel", site + link_path))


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
        first = (lead.contact_name or "").split(" ")[0] or "ju"
        if lead.kind == "audit":
            body = E.p(f"Faleminderit, {first}. E morëm kërkesën për auditim falas.") + E.p(
                "Brenda 2 ditëve pune ju dërgojmë me email 5 gjëra konkrete që do t'i përmirësonim, pa asnjë detyrim."
            )
        elif lead.kind == "estimate":
            body = E.p(f"Faleminderit, {first}. E morëm vlerësimin tuaj.") + E.p(
                "E shohim bashkë me nevojat tuaja dhe ju kthejmë një ofertë fikse me shkrim brenda 48 orësh."
            )
        else:
            body = E.p(f"Faleminderit, {first}. E morëm kërkesën tuaj.") + E.p(
                "E lexojmë brenda 24 orësh dhe ju kontaktojmë në mënyrën që zgjodhët. Nëse doni të flasim më shpejt, "
                "rezervoni një bisedë 20-minutëshe:"
            ) + E.button("Rezervo bisedën", get_settings().site_url + "/kontakt#rezervo")
        E.send_email(lead.email, "E morëm kërkesën tuaj · Krijo Studio", "Faleminderit për kërkesën", body, reply_to=_owner_email(db))


# ---------------------------------------------------------------- bookings


def booking_confirmed(db: Session, b: Booking) -> None:
    when = sq_datetime(db, b.starts_at)
    channel = CHANNEL_SQ.get(b.channel, b.channel)
    owner(
        db,
        "booking",
        f"Rezervim i ri: {when}",
        "Rezervim i ri",
        E.rows([("Kur", when), ("Si", channel), ("Biznesi", b.business), ("Kontakti", b.contact_name), ("Email", b.email), ("Telefoni", b.phone), ("Shënime", b.notes[:600])]),
        "/admin/bookings",
    )
    if b.email:
        cfg = get_setting(db, "booking")
        extra = E.p(f"Linku i takimit: {cfg['meeting_url']}") if b.channel == "video" and cfg.get("meeting_url") else ""
        if b.channel == "video" and not extra:
            extra = E.p("Linkun e video-thirrjes jua dërgojmë një ditë para takimit.")
        if b.channel == "phone":
            extra = E.p("Ju telefonojmë në numrin që na latë.")
        if b.channel == "office":
            extra = E.p(f"Adresa: {get_setting(db, 'business')['address']}")
        body = E.p(f"Faleminderit, {(b.contact_name or '').split(' ')[0] or 'ju'}. Biseda juaj është rezervuar.") + E.rows(
            [("Kur", when), ("Si", channel), ("Kohëzgjatja", f"{int((b.ends_at - b.starts_at).total_seconds() // 60)} minuta")]
        ) + extra + E.p("Nëse ju duhet ta ndryshoni orën, thjesht përgjigjuni këtij emaili.")
        attachment = ("krijo-takim.ics", ics(b, "Bisedë me Krijo Studio", "Bisedë njohjeje 20 minuta."), "text/calendar")
        E.send_email(b.email, f"Rezervimi u konfirmua: {when}", "Biseda u rezervua", body, reply_to=_owner_email(db), attachments=[attachment])


def booking_reminder(db: Session, b: Booking) -> bool:
    if not b.email:
        return False
    when = sq_datetime(db, b.starts_at)
    body = E.p(f"Përshëndetje {(b.contact_name or '').split(' ')[0]}, ju kujtojmë bisedën me Krijo Studio.") + E.rows(
        [("Kur", when), ("Si", CHANNEL_SQ.get(b.channel, b.channel))]
    ) + E.p("Nëse nuk mundeni, përgjigjuni këtij emaili dhe e caktojmë një orë tjetër.")
    return E.send_email(b.email, f"Kujtesë: biseda nesër, {when}", "Kujtesë për bisedën", body, reply_to=_owner_email(db))


def booking_followup(db: Session, b: Booking) -> bool:
    if not b.email:
        return False
    body = E.p(f"Përshëndetje {(b.contact_name or '').split(' ')[0]}, nuk arritëm të flisnim sot.") + E.p(
        "S'ka problem. Zgjidhni një orë tjetër që ju përshtatet:"
    ) + E.button("Zgjidh një orë", get_settings().site_url + "/kontakt#rezervo")
    return E.send_email(b.email, "Ta caktojmë një orë tjetër?", "Një orë tjetër?", body, reply_to=_owner_email(db))


# ---------------------------------------------------------------- portal and invoices


def portal_code(email: str, code: str) -> bool:
    body = E.p("Kodi juaj për t'u futur në portalin e klientit:") + (
        f'<p style="font-size:30px;font-weight:700;letter-spacing:0.2em;margin:8px 0 16px">{code}</p>'
    ) + E.p("Kodi vlen 10 minuta. Nëse nuk e kërkuat ju, mund ta injoroni këtë email.")
    return E.send_email(email, f"Kodi juaj: {code}", "Hyrja në portal", body)


def portal_invite(db: Session, client: Client, email: str, name: str) -> bool:
    site = get_settings().site_url
    body = E.p(f"Përshëndetje {name.split(' ')[0] if name else ''}, portali i projektit tuaj me Krijo Studio është gati.") + E.p(
        "Aty shihni progresin, miratoni dizajnet, ngarkoni skedarë dhe na shkruani. Hyni me emailin tuaj, pa fjalëkalim: "
        "ju dërgojmë një kod çdo herë."
    ) + E.button("Hap portalin", site + "/portal")
    return E.send_email(email, f"Portali i {client.name} është gati", "Mirë se vini në portal", body, reply_to=_owner_email(db))


def client_update(db: Session, client: Client, subject: str, title: str, text: str) -> None:
    if not client.portal_email_updates:
        return
    to = [u.email for u in client.users] or ([client.email] if client.email else [])
    if not to:
        return
    body = E.p(text) + E.button("Hap portalin", get_settings().site_url + "/portal")
    E.send_email(to, subject, title, body, reply_to=_owner_email(db))


def invoice_email(db: Session, inv: Invoice, *, reminder: bool = False) -> bool:
    client = inv.client
    to = [u.email for u in client.users] or ([client.email] if client.email else [])
    if not to:
        return False
    t = invoice_totals(inv)
    due = f"{inv.due_date.day} {SQ_MONTHS[inv.due_date.month - 1]} {inv.due_date.year}"
    bank = get_setting(db, "business").get("bank", "")
    intro = (
        f"Ju kujtojmë me mirësjellje faturën {inv.number}, me afat {due}."
        if reminder
        else f"Ju dërgojmë faturën {inv.number} për {inv.title or 'projektin tuaj'}."
    )
    body = E.p(intro) + E.rows([("Numri", inv.number), ("Shuma", money_label(t["total"], inv.currency)), ("Afati", due), ("Pagesa", bank)])
    if client.portal_show_invoices and client.users:
        body += E.button("Shiko faturën në portal", get_settings().site_url + "/portal")
    subject = f"Kujtesë: fatura {inv.number}" if reminder else f"Fatura {inv.number} nga Krijo Studio"
    return E.send_email(to, subject, "Kujtesë për faturën" if reminder else "Fatura juaj", body, reply_to=_owner_email(db))
