"""All database tables.

Money: lead/project values are whole euros (int). Invoice lines use Numeric so ALL/MKD amounts stay exact.
Times are stored in UTC (timestamptz); the studio's local time zone lives in Settings.
"""

from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import (
    JSON,
    BigInteger,
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base, utcnow


def ts(**kw):
    return mapped_column(DateTime(timezone=True), **kw)


# ---------------------------------------------------------------- admin accounts


class AdminUser(Base):
    __tablename__ = "admin_users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(254), unique=True)
    name: Mapped[str] = mapped_column(String(120))
    password_hash: Mapped[str] = mapped_column(String(255))
    totp_secret: Mapped[str | None] = mapped_column(String(64))
    totp_enabled: Mapped[bool] = mapped_column(Boolean, default=False)
    totp_last_counter: Mapped[int | None] = mapped_column(BigInteger)
    recovery_hashes: Mapped[list] = mapped_column(JSON, default=list)
    recovery_stored: Mapped[bool] = mapped_column(Boolean, default=False)
    failed_logins: Mapped[int] = mapped_column(Integer, default=0)
    locked_until: Mapped[datetime | None] = ts()
    created_at: Mapped[datetime] = ts(default=utcnow)
    last_login_at: Mapped[datetime | None] = ts()


class AdminSession(Base):
    __tablename__ = "admin_sessions"

    id: Mapped[int] = mapped_column(primary_key=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("admin_users.id", ondelete="CASCADE"))
    mfa: Mapped[bool] = mapped_column(Boolean, default=False)
    method: Mapped[str] = mapped_column(String(40), default="password")
    created_at: Mapped[datetime] = ts(default=utcnow)
    last_seen_at: Mapped[datetime] = ts(default=utcnow)
    expires_at: Mapped[datetime] = ts()
    revoked_at: Mapped[datetime | None] = ts()
    ip: Mapped[str | None] = mapped_column(String(64))
    user_agent: Mapped[str | None] = mapped_column(String(300))

    user: Mapped[AdminUser] = relationship()


class AuditLog(Base):
    """Append-only: the app never updates or deletes rows here."""

    __tablename__ = "audit_log"

    id: Mapped[int] = mapped_column(primary_key=True)
    at: Mapped[datetime] = ts(default=utcnow, index=True)
    actor: Mapped[str] = mapped_column(String(60))
    action: Mapped[str] = mapped_column(String(60))
    detail: Mapped[str] = mapped_column(Text, default="")
    level: Mapped[str] = mapped_column(String(10), default="info")
    ip: Mapped[str | None] = mapped_column(String(64))


class RateHit(Base):
    __tablename__ = "rate_hits"
    __table_args__ = (Index("ix_rate_hits_key_at", "key", "at"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    key: Mapped[str] = mapped_column(String(120))
    at: Mapped[datetime] = ts(default=utcnow)


# ---------------------------------------------------------------- settings and content


class Setting(Base):
    __tablename__ = "settings"

    key: Mapped[str] = mapped_column(String(40), primary_key=True)
    value: Mapped[dict] = mapped_column(JSON)
    updated_at: Mapped[datetime] = ts(default=utcnow, onupdate=utcnow)


class ContentEntry(Base):
    __tablename__ = "content_entries"
    __table_args__ = (UniqueConstraint("page", "lang", "field"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    page: Mapped[str] = mapped_column(String(80))
    lang: Mapped[str] = mapped_column(String(5))
    field: Mapped[str] = mapped_column(String(20))
    draft: Mapped[str] = mapped_column(Text, default="")
    published: Mapped[str] = mapped_column(Text, default="")
    updated_at: Mapped[datetime] = ts(default=utcnow, onupdate=utcnow)
    published_at: Mapped[datetime | None] = ts()


# ---------------------------------------------------------------- sales


class Lead(Base):
    __tablename__ = "leads"

    id: Mapped[int] = mapped_column(primary_key=True)
    created_at: Mapped[datetime] = ts(default=utcnow, index=True)
    updated_at: Mapped[datetime] = ts(default=utcnow, onupdate=utcnow)
    stage: Mapped[str] = mapped_column(String(20), default="new", index=True)
    source: Mapped[str] = mapped_column(String(40), default="Website form")
    kind: Mapped[str] = mapped_column(String(20), default="contact")
    business: Mapped[str] = mapped_column(String(160), default="")
    contact_name: Mapped[str] = mapped_column(String(120), default="")
    email: Mapped[str] = mapped_column(String(254), default="")
    phone: Mapped[str] = mapped_column(String(40), default="")
    city: Mapped[str] = mapped_column(String(80), default="")
    country: Mapped[str] = mapped_column(String(2), default="")
    service: Mapped[str] = mapped_column(String(120), default="")
    value_eur: Mapped[int] = mapped_column(Integer, default=0)
    budget: Mapped[str] = mapped_column(String(80), default="")
    timeline: Mapped[str] = mapped_column(String(80), default="")
    website: Mapped[str] = mapped_column(String(300), default="")
    message: Mapped[str] = mapped_column(Text, default="")
    details: Mapped[dict] = mapped_column(JSON, default=dict)
    notes: Mapped[str] = mapped_column(Text, default="")
    won_at: Mapped[datetime | None] = ts()
    client_id: Mapped[int | None] = mapped_column(ForeignKey("clients.id", ondelete="SET NULL"))
    # DASH-022, the promises on /privatesia: we wrote first (outreach contacts are deleted 3 months after the last
    # change if they never answer), and when they said "stop" (see stoplist.py for when each is deleted).
    outreach: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    stopped_at: Mapped[datetime | None] = ts()
    # DASH-024: what happens next and when; Overview lists the ones that are due or missing
    next_action: Mapped[str] = mapped_column(String(200), default="", server_default="")
    next_action_on: Mapped[date | None] = mapped_column(Date)

    activity: Mapped[list["LeadActivity"]] = relationship(
        back_populates="lead", cascade="all, delete-orphan", order_by="LeadActivity.at"
    )


class DoNotContact(Base):
    """Businesses that said "stop". Only the business name is kept, as /privatesia promises (DASH-022)."""

    __tablename__ = "do_not_contact"

    id: Mapped[int] = mapped_column(primary_key=True)
    created_at: Mapped[datetime] = ts(default=utcnow)
    business: Mapped[str] = mapped_column(String(160))
    key: Mapped[str] = mapped_column(String(160), unique=True)  # business name folded for matching, see stoplist.key


class LeadActivity(Base):
    __tablename__ = "lead_activity"

    id: Mapped[int] = mapped_column(primary_key=True)
    lead_id: Mapped[int] = mapped_column(ForeignKey("leads.id", ondelete="CASCADE"), index=True)
    at: Mapped[datetime] = ts(default=utcnow)
    text: Mapped[str] = mapped_column(Text)

    lead: Mapped[Lead] = relationship(back_populates="activity")


class PushSubscription(Base):
    """A phone or browser that gets the owner's alerts as push notifications (Web Push)."""

    __tablename__ = "push_subscriptions"

    id: Mapped[int] = mapped_column(primary_key=True)
    admin_id: Mapped[int] = mapped_column(ForeignKey("admin_users.id", ondelete="CASCADE"), index=True)
    endpoint: Mapped[str] = mapped_column(Text, unique=True)
    p256dh: Mapped[str] = mapped_column(String(200))
    auth: Mapped[str] = mapped_column(String(100))
    device: Mapped[str] = mapped_column(String(120), default="")
    created_at: Mapped[datetime] = ts(default=utcnow)
    last_ok_at: Mapped[datetime | None] = ts()


class Subscriber(Base):
    __tablename__ = "subscribers"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(254), unique=True)
    source: Mapped[str] = mapped_column(String(40), default="footer")
    token: Mapped[str] = mapped_column(String(64), unique=True)
    created_at: Mapped[datetime] = ts(default=utcnow)
    unsubscribed_at: Mapped[datetime | None] = ts()


class Booking(Base):
    __tablename__ = "bookings"

    id: Mapped[int] = mapped_column(primary_key=True)
    created_at: Mapped[datetime] = ts(default=utcnow)
    starts_at: Mapped[datetime] = ts(index=True)
    ends_at: Mapped[datetime] = ts()
    title: Mapped[str] = mapped_column(String(80), default="Intro call")
    business: Mapped[str] = mapped_column(String(160), default="")
    contact_name: Mapped[str] = mapped_column(String(120), default="")
    email: Mapped[str] = mapped_column(String(254), default="")
    phone: Mapped[str] = mapped_column(String(40), default="")
    channel: Mapped[str] = mapped_column(String(20), default="video")  # video | phone | office
    source: Mapped[str] = mapped_column(String(20), default="website")  # website | ai | whatsapp | client | manual
    status: Mapped[str] = mapped_column(String(20), default="upcoming")  # upcoming | done | noshow | cancelled
    notes: Mapped[str] = mapped_column(Text, default="")
    meeting_url: Mapped[str] = mapped_column(String(300), default="")
    reminder_sent_at: Mapped[datetime | None] = ts()
    followup_sent_at: Mapped[datetime | None] = ts()
    lead_id: Mapped[int | None] = mapped_column(ForeignKey("leads.id", ondelete="SET NULL"))
    client_id: Mapped[int | None] = mapped_column(ForeignKey("clients.id", ondelete="SET NULL"))


class ChatConversation(Base):
    __tablename__ = "chat_conversations"

    id: Mapped[int] = mapped_column(primary_key=True)
    token: Mapped[str] = mapped_column(String(64), unique=True)
    created_at: Mapped[datetime] = ts(default=utcnow)
    updated_at: Mapped[datetime] = ts(default=utcnow, onupdate=utcnow)
    messages: Mapped[list] = mapped_column(JSON, default=list)
    visitor: Mapped[str] = mapped_column(String(64), default="")
    # The site chat (channel "widget") shows in the admin inbox; "demo" chats come from the /ai page.
    channel: Mapped[str] = mapped_column(String(10), default="demo", server_default="demo")
    status: Mapped[str] = mapped_column(String(10), default="open", server_default="open")  # open | closed
    needs_human: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    ai_paused: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")  # the owner took over
    ai_replies: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    owner_unread: Mapped[bool] = mapped_column(Boolean, default=False, server_default="false")
    last_seen_at: Mapped[datetime | None] = ts()  # the visitor's last message or poll
    owner_emailed_at: Mapped[datetime | None] = ts()
    visitor_emailed_at: Mapped[datetime | None] = ts()
    page: Mapped[str] = mapped_column(String(200), default="", server_default="")
    contact_name: Mapped[str] = mapped_column(String(120), default="", server_default="")
    contact_email: Mapped[str] = mapped_column(String(254), default="", server_default="")
    contact_phone: Mapped[str] = mapped_column(String(40), default="", server_default="")
    lead_id: Mapped[int | None] = mapped_column(ForeignKey("leads.id", ondelete="SET NULL"))


class Task(Base):
    """The owner's own to-do list on the Overview screen."""

    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    done: Mapped[bool] = mapped_column(Boolean, default=False)
    due_date: Mapped[date | None] = mapped_column(Date)
    created_at: Mapped[datetime] = ts(default=utcnow)
    done_at: Mapped[datetime | None] = ts()


# ---------------------------------------------------------------- clients and delivery


class Client(Base):
    __tablename__ = "clients"

    id: Mapped[int] = mapped_column(primary_key=True)
    created_at: Mapped[datetime] = ts(default=utcnow)
    name: Mapped[str] = mapped_column(String(160))
    slug: Mapped[str] = mapped_column(String(160), unique=True)
    city: Mapped[str] = mapped_column(String(80), default="")
    country: Mapped[str] = mapped_column(String(2), default="KS")
    contact_name: Mapped[str] = mapped_column(String(120), default="")
    email: Mapped[str] = mapped_column(String(254), default="")
    phone: Mapped[str] = mapped_column(String(40), default="")
    services: Mapped[str] = mapped_column(String(200), default="")
    status: Mapped[str] = mapped_column(String(20), default="onboarding")  # onboarding | active | paused | past
    since: Mapped[date | None] = mapped_column(Date)
    notes: Mapped[str] = mapped_column(Text, default="")
    vat_registered: Mapped[bool] = mapped_column(Boolean, default=False)
    language: Mapped[str] = mapped_column(String(5), default="sq")
    color: Mapped[str] = mapped_column(String(9), default="#0B2A5C")
    # client portal
    portal_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    portal_show_invoices: Mapped[bool] = mapped_column(Boolean, default=True)
    portal_allow_uploads: Mapped[bool] = mapped_column(Boolean, default=True)
    portal_approvals: Mapped[bool] = mapped_column(Boolean, default=True)
    portal_email_updates: Mapped[bool] = mapped_column(Boolean, default=True)

    subscriptions: Mapped[list["Subscription"]] = relationship(cascade="all, delete-orphan")
    users: Mapped[list["ClientUser"]] = relationship(cascade="all, delete-orphan")


class Subscription(Base):
    """Recurring monthly fees (care plan, chatbot, social). MRR is the sum of the active ones."""

    __tablename__ = "subscriptions"

    id: Mapped[int] = mapped_column(primary_key=True)
    client_id: Mapped[int] = mapped_column(ForeignKey("clients.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(120))
    monthly_eur: Mapped[int] = mapped_column(Integer)
    start_date: Mapped[date] = mapped_column(Date)
    end_date: Mapped[date | None] = mapped_column(Date)


class ClientUser(Base):
    """A person who can sign in to the client portal (email + one-time code)."""

    __tablename__ = "client_users"

    id: Mapped[int] = mapped_column(primary_key=True)
    client_id: Mapped[int] = mapped_column(ForeignKey("clients.id", ondelete="CASCADE"), index=True)
    email: Mapped[str] = mapped_column(String(254), unique=True)
    name: Mapped[str] = mapped_column(String(120), default="")
    created_at: Mapped[datetime] = ts(default=utcnow)
    last_login_at: Mapped[datetime | None] = ts()
    last_seen_at: Mapped[datetime | None] = ts()

    client: Mapped[Client] = relationship(back_populates="users")


class PortalCode(Base):
    __tablename__ = "portal_codes"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(254), index=True)
    code_hash: Mapped[str] = mapped_column(String(64))
    created_at: Mapped[datetime] = ts(default=utcnow)
    expires_at: Mapped[datetime] = ts()
    attempts: Mapped[int] = mapped_column(Integer, default=0)
    used_at: Mapped[datetime | None] = ts()


class PortalSession(Base):
    __tablename__ = "portal_sessions"

    id: Mapped[int] = mapped_column(primary_key=True)
    token_hash: Mapped[str] = mapped_column(String(64), unique=True)
    client_user_id: Mapped[int] = mapped_column(ForeignKey("client_users.id", ondelete="CASCADE"))
    created_at: Mapped[datetime] = ts(default=utcnow)
    last_seen_at: Mapped[datetime] = ts(default=utcnow)
    expires_at: Mapped[datetime] = ts()
    revoked_at: Mapped[datetime | None] = ts()

    user: Mapped[ClientUser] = relationship()


class ProjectTemplate(Base):
    __tablename__ = "project_templates"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    category: Mapped[str] = mapped_column(String(40))
    price_eur: Mapped[int] = mapped_column(Integer, default=0)
    monthly_eur: Mapped[int] = mapped_column(Integer, default=0)
    days: Mapped[int] = mapped_column(Integer, default=14)
    # [{"en": "Design", "sq": "Dizajni", "tasks": ["...", ...]}, ...]
    phases: Mapped[list] = mapped_column(JSON, default=list)
    used_count: Mapped[int] = mapped_column(Integer, default=0)
    position: Mapped[int] = mapped_column(Integer, default=0)
    active: Mapped[bool] = mapped_column(Boolean, default=True)


class StartingPoint(Base):
    """What to ask, check and deliver for one service. Adding it to a job saves a full copy."""

    __tablename__ = "starting_points"

    id: Mapped[int] = mapped_column(primary_key=True)
    key: Mapped[str] = mapped_column(String(20), unique=True)
    name_en: Mapped[str] = mapped_column(String(80))
    name_sq: Mapped[str] = mapped_column(String(80))
    grp: Mapped[str] = mapped_column(String(40))
    status: Mapped[str] = mapped_column(String(10), default="brief")  # available | brief | ask | off
    price_type: Mapped[str] = mapped_column(String(10), default="brief")  # fixed | from | brief
    content: Mapped[dict] = mapped_column(JSON)
    delivery: Mapped[dict] = mapped_column(JSON)  # what must be ready and ticked before "available"
    version: Mapped[int] = mapped_column(Integer, default=1)
    position: Mapped[int] = mapped_column(Integer, default=0)


class JobCounter(Base):
    """The last job number used each year. It never goes down, so a number is never used twice."""

    __tablename__ = "job_counters"

    year: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=False)
    last: Mapped[int] = mapped_column(Integer)


class Job(Base):
    """One piece of work under one reference. It belongs to a lead or a client, never both."""

    __tablename__ = "jobs"
    __table_args__ = (CheckConstraint("(lead_id IS NULL) <> (client_id IS NULL)", name="jobs_one_owner"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    ref: Mapped[str] = mapped_column(String(20), unique=True)
    created_at: Mapped[datetime] = ts(default=utcnow)
    lead_id: Mapped[int | None] = mapped_column(ForeignKey("leads.id", ondelete="CASCADE"), index=True)
    client_id: Mapped[int | None] = mapped_column(ForeignKey("clients.id", ondelete="CASCADE"), index=True)

    services: Mapped[list["JobService"]] = relationship(order_by="JobService.id", back_populates="job")
    papers: Mapped[list["JobPaper"]] = relationship(order_by="JobPaper.id", back_populates="job")


class JobService(Base):
    """A service on a job, with its own copy of the starting point. Later edits there never change it."""

    __tablename__ = "job_services"
    __table_args__ = (CheckConstraint("price_eur > 0", name="job_services_price_above_zero"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    job_id: Mapped[int] = mapped_column(ForeignKey("jobs.id", ondelete="CASCADE"), index=True)
    key: Mapped[str] = mapped_column(String(20))
    name_en: Mapped[str] = mapped_column(String(80))
    name_sq: Mapped[str] = mapped_column(String(80))
    version: Mapped[int] = mapped_column(Integer)
    content: Mapped[dict] = mapped_column(JSON)
    answers: Mapped[dict] = mapped_column(JSON, default=dict)  # {"questions:0": "..."}
    ticks: Mapped[list] = mapped_column(JSON, default=list)  # ["checks:0", ...]
    price_type: Mapped[str] = mapped_column(String(10))  # fixed | from | brief
    price_eur: Mapped[int | None] = mapped_column(Integer)  # empty until the owner sets it, never 0
    status: Mapped[str] = mapped_column(String(10), default="gathering")  # gathering | checking | ready | stopped

    job: Mapped[Job] = relationship(back_populates="services")


class JobPaper(Base):
    """Where one client paper is. Part 1 only tracks it; nothing is written or sent."""

    __tablename__ = "job_papers"
    __table_args__ = (UniqueConstraint("job_id", "kind"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    job_id: Mapped[int] = mapped_column(ForeignKey("jobs.id", ondelete="CASCADE"))
    kind: Mapped[str] = mapped_column(String(20))
    status: Mapped[str] = mapped_column(String(10), default="not_sent")  # not_sent | sent | waiting | done
    dates: Mapped[dict] = mapped_column(JSON, default=dict)  # {"sent": "2026-12-01", ...}

    job: Mapped[Job] = relationship(back_populates="papers")


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(primary_key=True)
    created_at: Mapped[datetime] = ts(default=utcnow)
    client_id: Mapped[int] = mapped_column(ForeignKey("clients.id", ondelete="CASCADE"), index=True)
    template_id: Mapped[int | None] = mapped_column(ForeignKey("project_templates.id", ondelete="SET NULL"))
    name: Mapped[str] = mapped_column(String(160))
    template_name: Mapped[str] = mapped_column(String(120), default="")
    # active | client_review | paused | done
    status: Mapped[str] = mapped_column(String(20), default="active")
    start_date: Mapped[date | None] = mapped_column(Date)
    due_date: Mapped[date | None] = mapped_column(Date)
    value_eur: Mapped[int] = mapped_column(Integer, default=0)
    currency: Mapped[str] = mapped_column(String(3), default="EUR")
    description: Mapped[str] = mapped_column(Text, default="")
    done_at: Mapped[datetime | None] = ts()
    next_action: Mapped[str] = mapped_column(String(200), default="", server_default="")  # DASH-024, internal only
    next_action_on: Mapped[date | None] = mapped_column(Date)

    client: Mapped[Client] = relationship()
    phases: Mapped[list["ProjectPhase"]] = relationship(
        cascade="all, delete-orphan", order_by="ProjectPhase.position"
    )


class ProjectPhase(Base):
    __tablename__ = "project_phases"

    id: Mapped[int] = mapped_column(primary_key=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), index=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    name_en: Mapped[str] = mapped_column(String(80))
    name_sq: Mapped[str] = mapped_column(String(80))

    tasks: Mapped[list["ProjectTask"]] = relationship(
        cascade="all, delete-orphan", order_by="ProjectTask.position"
    )


class ProjectTask(Base):
    __tablename__ = "project_tasks"

    id: Mapped[int] = mapped_column(primary_key=True)
    phase_id: Mapped[int] = mapped_column(ForeignKey("project_phases.id", ondelete="CASCADE"), index=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    title: Mapped[str] = mapped_column(String(200))
    done: Mapped[bool] = mapped_column(Boolean, default=False)
    done_at: Mapped[datetime | None] = ts()


class Approval(Base):
    __tablename__ = "approvals"

    id: Mapped[int] = mapped_column(primary_key=True)
    project_id: Mapped[int] = mapped_column(ForeignKey("projects.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(String(300), default="")
    link: Mapped[str] = mapped_column(String(500), default="")
    status: Mapped[str] = mapped_column(String(20), default="pending")  # pending | approved | changes
    comment: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = ts(default=utcnow)
    decided_at: Mapped[datetime | None] = ts()
    decided_by: Mapped[str] = mapped_column(String(120), default="")

    project: Mapped[Project] = relationship()


class FileItem(Base):
    __tablename__ = "files"

    id: Mapped[int] = mapped_column(primary_key=True)
    client_id: Mapped[int] = mapped_column(ForeignKey("clients.id", ondelete="CASCADE"), index=True)
    project_id: Mapped[int | None] = mapped_column(ForeignKey("projects.id", ondelete="SET NULL"))
    name: Mapped[str] = mapped_column(String(200))
    size: Mapped[int] = mapped_column(BigInteger, default=0)
    content_type: Mapped[str] = mapped_column(String(120), default="application/octet-stream")
    storage: Mapped[str] = mapped_column(String(10), default="local")  # local | blob
    storage_key: Mapped[str] = mapped_column(String(500))
    uploaded_by: Mapped[str] = mapped_column(String(10), default="studio")  # studio | client
    uploader_name: Mapped[str] = mapped_column(String(120), default="Krijo")
    created_at: Mapped[datetime] = ts(default=utcnow)


class Message(Base):
    __tablename__ = "messages"

    id: Mapped[int] = mapped_column(primary_key=True)
    client_id: Mapped[int] = mapped_column(ForeignKey("clients.id", ondelete="CASCADE"), index=True)
    sender: Mapped[str] = mapped_column(String(10))  # studio | client
    author_name: Mapped[str] = mapped_column(String(120), default="")
    body: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = ts(default=utcnow)
    read_at: Mapped[datetime | None] = ts()


class ClientActivity(Base):
    """What happened on a client account, shown on the portal admin screen."""

    __tablename__ = "client_activity"

    id: Mapped[int] = mapped_column(primary_key=True)
    client_id: Mapped[int] = mapped_column(ForeignKey("clients.id", ondelete="CASCADE"), index=True)
    at: Mapped[datetime] = ts(default=utcnow)
    text: Mapped[str] = mapped_column(String(300))


# ---------------------------------------------------------------- billing


class Invoice(Base):
    __tablename__ = "invoices"

    id: Mapped[int] = mapped_column(primary_key=True)
    number: Mapped[str] = mapped_column(String(40), unique=True)
    client_id: Mapped[int] = mapped_column(ForeignKey("clients.id", ondelete="RESTRICT"), index=True)
    project_id: Mapped[int | None] = mapped_column(ForeignKey("projects.id", ondelete="SET NULL"))
    title: Mapped[str] = mapped_column(String(160), default="")
    currency: Mapped[str] = mapped_column(String(3), default="EUR")
    issue_date: Mapped[date] = mapped_column(Date)
    due_date: Mapped[date] = mapped_column(Date)
    # draft | sent | paid | void  ("overdue" is derived: sent and past due)
    status: Mapped[str] = mapped_column(String(10), default="draft", index=True)
    vat_rate: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=Decimal("0"))
    discount_pct: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=Decimal("0"))
    notes: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = ts(default=utcnow)
    sent_at: Mapped[datetime | None] = ts()
    paid_at: Mapped[datetime | None] = ts()
    reminded_at: Mapped[datetime | None] = ts()

    client: Mapped[Client] = relationship()
    items: Mapped[list["InvoiceItem"]] = relationship(
        cascade="all, delete-orphan", order_by="InvoiceItem.position"
    )


class InvoiceItem(Base):
    __tablename__ = "invoice_items"

    id: Mapped[int] = mapped_column(primary_key=True)
    invoice_id: Mapped[int] = mapped_column(ForeignKey("invoices.id", ondelete="CASCADE"), index=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    description: Mapped[str] = mapped_column(String(300))
    qty: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=Decimal("1"))
    unit_price: Mapped[Decimal] = mapped_column(Numeric(12, 2), default=Decimal("0"))


class Proposal(Base):
    """DASH-020: a written offer built from the price list. Draft → sent → accepted or declined.
    Accepting it creates the project and a first-payment task. It goes with its lead or client when those are deleted."""

    __tablename__ = "proposals"

    id: Mapped[int] = mapped_column(primary_key=True)
    created_at: Mapped[datetime] = ts(default=utcnow)
    number: Mapped[str] = mapped_column(String(30), unique=True)  # KRIJO-OF-2026-001
    lead_id: Mapped[int | None] = mapped_column(ForeignKey("leads.id", ondelete="CASCADE"), index=True)
    client_id: Mapped[int | None] = mapped_column(ForeignKey("clients.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(160))
    status: Mapped[str] = mapped_column(String(10), default="draft")  # draft | sent | accepted | declined
    understood: Mapped[str] = mapped_column(Text, default="")  # "Çfarë kuptuam", from the questionnaire and messages
    days: Mapped[int] = mapped_column(Integer, default=0)  # working days from the first payment and materials
    rush: Mapped[bool] = mapped_column(Boolean, default=False)
    discount_pct: Mapped[int] = mapped_column(Integer, default=0)
    discount_label: Mapped[str] = mapped_column(String(80), default="")
    valid_until: Mapped[date | None] = mapped_column(Date)
    sent_at: Mapped[datetime | None] = ts()
    accepted_at: Mapped[datetime | None] = ts()
    declined_at: Mapped[datetime | None] = ts()
    project_id: Mapped[int | None] = mapped_column(ForeignKey("projects.id", ondelete="SET NULL"))

    items: Mapped[list["ProposalItem"]] = relationship(cascade="all, delete-orphan", order_by="ProposalItem.position")


class ProposalItem(Base):
    __tablename__ = "proposal_items"

    id: Mapped[int] = mapped_column(primary_key=True)
    proposal_id: Mapped[int] = mapped_column(ForeignKey("proposals.id", ondelete="CASCADE"), index=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    key: Mapped[str] = mapped_column(String(40), default="custom")  # a price_list key, or "custom"
    name: Mapped[str] = mapped_column(String(160))
    qty: Mapped[int] = mapped_column(Integer, default=1)
    unit_eur: Mapped[int] = mapped_column(Integer, default=0)
    per: Mapped[str] = mapped_column(String(10), default="")  # "faqe", "orë", "muaj" or empty
    package: Mapped[bool] = mapped_column(Boolean, default=False)
    monthly: Mapped[bool] = mapped_column(Boolean, default=False)
