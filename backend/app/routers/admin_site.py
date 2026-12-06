"""Admin: website text (drafts and publishing), settings, and account security."""

import logging
from datetime import timedelta

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .. import ai, replies
from ..config import get_settings
from ..db import get_db, utcnow
from ..deps import current_admin, current_admin_session, require_csrf_header
from ..models import AdminSession, AdminUser, AuditLog, ContentEntry
from ..security import audit, client_ip, hash_password, hash_recovery, new_recovery_codes, recent_hits, record_hit, verify_password, verify_totp
from ..site_settings import DEFAULTS, get_all, put_setting
from ..util import iso
from .auth import CODE_TRIES_PER_USER, CODE_WINDOW

log = logging.getLogger("krijo.content")

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_csrf_header), Depends(current_admin)])

# Wrong current passwords on the password-change form, per owner, per 15 minutes (SEC-004).
PASSWORD_TRIES = 5

LANGS = ("sq", "en", "de")  # the site languages; Macedonian was dropped (WEB-001)
FIELDS = ("h", "sub", "cta", "seoT", "seoD")
LIMITS = {"h": 200, "sub": 600, "cta": 60, "seoT": 120, "seoD": 320}


def _404():
    raise HTTPException(404, "Not found.")


# ---------------------------------------------------------------- content


def _revalidate() -> bool:
    s = get_settings()
    if not s.revalidate_secret:
        return False
    try:
        r = httpx.post(f"{s.site_url}/revalidate", headers={"x-revalidate-secret": s.revalidate_secret}, timeout=8)
        return r.status_code < 300
    except httpx.HTTPError as exc:
        log.warning("revalidate failed: %s", exc)
        return False


@router.get("/content")
def get_content(db: Session = Depends(get_db)):
    """{page: {lang: {field: {draft, published}}}} plus which pages (and languages) have unpublished changes."""
    pages: dict = {}
    dirty: dict[str, set[str]] = {}
    last: dict[str, str | None] = {}
    for e in db.scalars(select(ContentEntry)):
        pages.setdefault(e.page, {}).setdefault(e.lang, {})[e.field] = {"draft": e.draft, "published": e.published}
        if e.draft != e.published:
            dirty.setdefault(e.page, set()).add(e.lang)
        if e.published_at and (last.get(e.page) is None or iso(e.published_at) > (last[e.page] or "")):
            last[e.page] = iso(e.published_at)
    return {"pages": pages, "dirty": sorted(dirty), "dirty_langs": {p: sorted(l) for p, l in dirty.items()}, "published_at": last}


class ContentIn(BaseModel):
    fields: dict[str, str]


@router.put("/content/{page}/{lang}")
def save_draft(page: str, lang: str, body: ContentIn, db: Session = Depends(get_db)):
    if lang not in LANGS or not page or len(page) > 80:
        _404()
    for field, value in body.fields.items():
        if field not in FIELDS:
            raise HTTPException(422, f"Unknown field {field}.")
        if len(value) > LIMITS[field]:
            raise HTTPException(422, f"{field} is too long.")
        e = db.scalar(select(ContentEntry).where(ContentEntry.page == page, ContentEntry.lang == lang, ContentEntry.field == field))
        if e is None:
            e = ContentEntry(page=page, lang=lang, field=field, draft=value, published="")
            db.add(e)
        else:
            e.draft = value
    db.commit()
    return get_content(db)


def _rows(db: Session, page: str, lang: str | None) -> list[ContentEntry]:
    """DASH-026: one language of a page, or every language when none is given (the older admin screen)."""
    if lang is not None and lang not in LANGS:
        _404()
    q = select(ContentEntry).where(ContentEntry.page == page)
    if lang is not None:
        q = q.where(ContentEntry.lang == lang)
    return list(db.scalars(q))


@router.post("/content/{page}/publish")
def publish(page: str, request: Request, lang: str | None = Query(default=None), admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    rows = _rows(db, page, lang)
    now = utcnow()
    changed = 0
    for e in rows:
        if e.draft != e.published:
            e.published = e.draft
            e.published_at = now
            changed += 1
    audit(db, f"admin:{admin.id}", "content.publish", f"Published page “{page}”{f' ({lang})' if lang else ''} ({changed} fields)", ip=client_ip(request))
    db.commit()
    live = _revalidate()
    data = get_content(db)
    data["revalidated"] = live
    return data


@router.post("/content/{page}/discard")
def discard(page: str, lang: str | None = Query(default=None), db: Session = Depends(get_db)):
    for e in _rows(db, page, lang):
        e.draft = e.published
    db.commit()
    return get_content(db)


# ---------------------------------------------------------------- settings


def _int(v, lo: int, hi: int) -> int:
    try:
        n = int(v)
    except (TypeError, ValueError):
        raise HTTPException(422, "Expected a number.")
    if not lo <= n <= hi:
        raise HTTPException(422, f"Number must be between {lo} and {hi}.")
    return n


def _clean(key: str, v: dict) -> dict:
    """Light validation so a bad value can't break invoice numbering."""
    if key == "billing":
        v["next_number"] = _int(v.get("next_number", 1), 1, 999999)
        v["terms_days"] = _int(v.get("terms_days", 14), 0, 120)
        v["deposit_pct"] = _int(v.get("deposit_pct", 50), 0, 100)
        v["prefix"] = str(v.get("prefix", "KRJ-"))[:20]
    if key == "offer":
        v["total"] = _int(v.get("total", 10), 0, 1000)
        v["used"] = _int(v.get("used", 0), 0, 1000)
        v["pct"] = _int(v.get("pct", 20), 0, 90)
        v["on"] = bool(v.get("on"))
    if key == "money":
        fx = v.get("fx", {})
        try:
            v["fx"] = {"EUR": 1, "ALL": float(fx.get("ALL", 98)), "MKD": float(fx.get("MKD", 61.5))}
        except (TypeError, ValueError):
            raise HTTPException(422, "Exchange rates must be numbers.")
        v["currencies"] = [c for c in v.get("currencies", ["EUR"]) if c in ("EUR", "ALL", "MKD")] or ["EUR"]
        if "EUR" not in v["currencies"]:
            v["currencies"].insert(0, "EUR")
    if key == "business":
        v = {k: str(val)[:300] for k, val in v.items() if k in DEFAULTS["business"]}
    if key == "chat":
        v["on"] = bool(v.get("on", True))
        v["ai_on"] = bool(v.get("ai_on", True))
        v["greeting"] = str(v.get("greeting", "")).strip()[:300]
        quick, used = [], set()
        for item in v.get("quick", []) if isinstance(v.get("quick"), list) else []:
            if not isinstance(item, dict):
                continue
            q, a = str(item.get("q", "")).strip()[:80], str(item.get("a", "")).strip()[:1000]
            if q and a and len(quick) < 6:
                quick.append({"id": str(item.get("id", "")).strip()[:20], "q": q, "a": a})
        for i, item in enumerate(quick, 1):
            # keep ids the widget already knows; give new or repeated ones a free "qN"
            if not item["id"] or item["id"] in used or item["id"] == "person":
                n = i
                while f"q{n}" in used:
                    n += 1
                item["id"] = f"q{n}"
            used.add(item["id"])
        v["quick"] = quick
    return v


@router.get("/settings")
def get_settings_all(db: Session = Depends(get_db)):
    s = get_settings()
    data = get_all(db)
    data["integrations"] = {
        "push": bool(s.vapid_public_key and s.vapid_private_key),
        "email": bool(s.resend_api_key),
        "ai": bool(ai.providers(s)),
        "files": bool(s.blob_read_write_token),
        "cron": bool(s.cron_secret),
        "revalidate": bool(s.revalidate_secret),
    }
    return data


@router.put("/settings/{key}")
def put_settings(key: str, value: dict, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    if key not in DEFAULTS:
        _404()
    merged = put_setting(db, key, _clean(key, dict(value)))
    audit(db, f"admin:{admin.id}", "settings.update", f"Changed settings: {key}", ip=client_ip(request))
    db.commit()
    if key in ("offer", "business", "chat"):
        _revalidate()
    return merged


# ---------------------------------------------------------------- security


class ReplyIn(BaseModel):
    text: str = Field(min_length=1, max_length=4000)


@router.get("/replies")
def reply_library(db: Session = Depends(get_db)):
    """DASH-025: saved replies A to E (docs/business/emails-sq.md) with the owner's edits; set F shows only its lock."""
    return replies.library(db)


@router.put("/replies/{reply_id}")
def edit_reply(reply_id: str, body: ReplyIn, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    if reply_id not in replies.by_id():
        raise HTTPException(404, "There is no saved reply with that number. Set F stays locked until the lawyer answers.")
    text = body.text.strip()
    if m := replies.TIMING.search(text):
        raise HTTPException(422, f"Saved replies don't promise a reply time (\"{m.group()}\"). The site says only \"në ditë pune\".")
    ed = replies.edits(db)
    ed[reply_id] = text
    replies.save_edits(db, ed)
    audit(db, f"admin:{admin.id}", "reply.edit", f"Edited saved reply {reply_id}", ip=client_ip(request))
    db.commit()
    return replies.library(db)


@router.delete("/replies/{reply_id}")
def reset_reply(reply_id: str, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    ed = replies.edits(db)
    if ed.pop(reply_id, None) is not None:
        replies.save_edits(db, ed)
        audit(db, f"admin:{admin.id}", "reply.reset", f"Saved reply {reply_id} back to the text in emails-sq.md", ip=client_ip(request))
        db.commit()
    return replies.library(db)


AUTOMATION_DAYS = 30
DAILY_LATE_HOURS = 26  # Vercel Cron runs the daily job once a day; two hours of slack before it counts as missed


@router.get("/automations")
def automations(db: Session = Depends(get_db)):
    """DASH-027: what the app did by itself in the last 30 days: daily job runs, emails, reminders, with the result."""
    now = utcnow()
    rows = list(
        db.scalars(
            select(AuditLog).where(AuditLog.actor == "system", AuditLog.at >= now - timedelta(days=AUTOMATION_DAYS)).order_by(AuditLog.at.desc()).limit(500)
        )
    )
    last_run = db.scalar(select(func.max(AuditLog.at)).where(AuditLog.action == "cron.run"))
    count = lambda action: sum(1 for r in rows if r.action == action)  # noqa: E731
    return {
        "days": AUTOMATION_DAYS,
        "last_run": iso(last_run),
        "late": last_run is None or last_run < now - timedelta(hours=DAILY_LATE_HOURS),
        "counts": {"runs": count("cron.run"), "failed_runs": count("cron.failed"), "emails_sent": count("email.sent"), "emails_failed": count("email.failed")},
        "lines": [{"at": iso(r.at), "action": r.action, "detail": r.detail, "level": r.level} for r in rows],
    }


@router.get("/security")
def security(sess: AdminSession = Depends(current_admin_session), db: Session = Depends(get_db)):
    user = sess.user
    s = get_settings()
    admins = db.scalar(select(func.count()).select_from(AdminUser)) or 0
    left = len(user.recovery_hashes or [])
    checks = [
        {"t": "Authenticator code required at every sign-in", "ok": user.totp_enabled},
        {"t": "Sign-in limit: 5 wrong passwords lock that network for 15 minutes; 10 wrong codes pause the code step", "ok": True},
        {"t": "Only 1 admin account", "ok": admins == 1},
        {"t": "Recovery codes stored offline", "ok": user.recovery_stored and left > 0},
        {"t": f"At least 3 recovery codes left ({left} left)", "ok": left >= 3},
        {"t": "Secure, HTTP-only session cookies" + ("" if s.secure_cookies else " (switches on by itself on the live https site)"), "ok": s.secure_cookies},
        {"t": "Every sign-in and change written to the audit log", "ok": True},
        {"t": "Scheduled jobs protected by a secret", "ok": bool(s.cron_secret) or not s.on_vercel},
    ]
    sessions = db.scalars(
        select(AdminSession)
        .where(AdminSession.user_id == user.id, AdminSession.mfa.is_(True), AdminSession.revoked_at.is_(None), AdminSession.expires_at > utcnow())
        .order_by(AdminSession.last_seen_at.desc())
    )
    log_rows = db.scalars(select(AuditLog).order_by(AuditLog.at.desc()).limit(100))
    return {
        "score": sum(1 for c in checks if c["ok"]),
        "max": len(checks),
        "checks": checks,
        "recovery_left": left,
        "recovery_stored": user.recovery_stored,
        "sessions": [
            {
                "id": x.id,
                "this": x.id == sess.id,
                "user_agent": x.user_agent,
                "ip": x.ip,
                "method": x.method,
                "created_at": iso(x.created_at),
                "last_seen_at": iso(x.last_seen_at),
            }
            for x in sessions
        ],
        "log": [{"at": iso(r.at), "actor": r.actor, "action": r.action, "detail": r.detail, "level": r.level, "ip": r.ip} for r in log_rows],
    }


@router.delete("/sessions/{session_id}")
def revoke_session(session_id: int, request: Request, sess: AdminSession = Depends(current_admin_session), db: Session = Depends(get_db)):
    x = db.get(AdminSession, session_id)
    if x is None or x.user_id != sess.user_id:
        _404()
    x.revoked_at = utcnow()
    audit(db, f"admin:{sess.user_id}", "session.revoke", f"Signed out a session ({(x.user_agent or '')[:60]})", ip=client_ip(request))
    db.commit()
    return {"ok": True}


@router.post("/security/recovery-stored")
def recovery_stored(request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    admin.recovery_stored = True
    audit(db, f"admin:{admin.id}", "recovery.stored", "Marked recovery codes as stored offline", ip=client_ip(request))
    db.commit()
    return {"ok": True}


class CodeIn(BaseModel):
    code: str = Field(min_length=6, max_length=6)


def _limit_tries(db: Session, key: str, limit: int, window: timedelta, message: str):
    """Count this try before checking it (so parallel requests can't slip past); delete the hit when it succeeds."""
    seconds = int(window.total_seconds())
    if recent_hits(db, key, seconds) >= limit:
        raise HTTPException(429, message)
    hit = record_hit(db, key)
    db.commit()
    if recent_hits(db, key, seconds) > limit:
        raise HTTPException(429, message)
    return hit


@router.post("/security/recovery-codes")
def regenerate_codes(body: CodeIn, request: Request, admin: AdminUser = Depends(current_admin), db: Session = Depends(get_db)):
    # Shares the sign-in's wrong-code budget, so a stolen session can't guess codes here instead (SEC-004).
    hit = _limit_tries(db, f"codefail:{admin.id}", CODE_TRIES_PER_USER, CODE_WINDOW, "Too many wrong codes. Wait 15 minutes.")
    db.refresh(admin, with_for_update=True)  # one code, one use, even for parallel requests
    counter = verify_totp(admin.totp_secret or "", body.code, admin.totp_last_counter)
    if counter is None:
        audit(db, f"admin:{admin.id}", "recovery.code_fail", "Wrong authenticator code when creating recovery codes", level="warn", ip=client_ip(request))
        db.commit()
        raise HTTPException(401, "That authenticator code is not right.")
    db.delete(hit)
    admin.totp_last_counter = counter
    codes = new_recovery_codes()
    admin.recovery_hashes = [hash_recovery(c) for c in codes]
    admin.recovery_stored = False
    audit(db, f"admin:{admin.id}", "recovery.regenerate", "Created new recovery codes (old ones stopped working)", level="warn", ip=client_ip(request))
    db.commit()
    return {"codes": codes}


class PasswordIn(BaseModel):
    current: str = Field(min_length=1, max_length=200)
    new: str = Field(min_length=12, max_length=200)


@router.post("/security/password")
def change_password(body: PasswordIn, request: Request, sess: AdminSession = Depends(current_admin_session), db: Session = Depends(get_db)):
    user = sess.user
    hit = _limit_tries(db, f"pwchange:{user.id}", PASSWORD_TRIES, CODE_WINDOW, "Too many wrong passwords. Wait 15 minutes.")
    if not verify_password(user.password_hash, body.current):
        audit(db, f"admin:{user.id}", "password.fail", "Wrong current password on password change", level="warn", ip=client_ip(request))
        db.commit()
        raise HTTPException(401, "The current password is wrong.")
    db.delete(hit)
    user.password_hash = hash_password(body.new)
    # sign out everywhere else
    for x in db.scalars(select(AdminSession).where(AdminSession.user_id == user.id, AdminSession.id != sess.id, AdminSession.revoked_at.is_(None))):
        x.revoked_at = utcnow()
    audit(db, f"admin:{user.id}", "password.change", "Changed password and signed out other sessions", level="warn", ip=client_ip(request))
    db.commit()
    return {"ok": True}

