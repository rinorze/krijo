"""DASH-027: the automations log shows every daily run, email and reminder of the last 30 days, with the result."""

from datetime import timedelta

import pytest

from app import emails, notify, stoplist
from app.db import utcnow
from app.models import AuditLog
from tests.conftest import H

CRON = {"Authorization": "Bearer test-cron-secret"}


def test_every_email_leaves_one_line_without_address_or_subject(client, db, monkeypatch):
    monkeypatch.setattr(emails, "send_email", lambda *a, **kw: True)
    notify.portal_code("arta@example.com", "482913")
    monkeypatch.setattr(emails, "send_email", lambda *a, **kw: False)
    notify.portal_code("arta@example.com", "771100")
    lines = db.query(AuditLog).filter(AuditLog.action.like("email.%")).order_by(AuditLog.id).all()
    assert [(x.action, x.level, x.detail) for x in lines] == [
        ("email.sent", "info", "Portal sign-in code"),
        ("email.failed", "warn", "Portal sign-in code"),
    ]
    for x in lines:  # the code is in the subject, the address is personal: neither is logged
        assert "482913" not in x.detail and "771100" not in x.detail and "@" not in x.detail


def test_automations_lists_runs_and_emails_and_warns_when_the_daily_job_is_late(admin, client, db, monkeypatch):
    r = admin.get("/api/admin/automations").json()
    assert r["late"] is True and r["last_run"] is None and r["lines"] == []
    monkeypatch.setattr(emails, "send_email", lambda *a, **kw: True)
    assert client.get("/api/cron/reminders", headers=CRON).status_code == 200
    notify.portal_code("arta@example.com", "123456")
    db.add(AuditLog(actor="system", action="cron.run", detail="an old run", at=utcnow() - timedelta(days=31)))
    db.add(AuditLog(actor="admin:1", action="login", detail="not an automation"))
    db.commit()
    r = admin.get("/api/admin/automations").json()
    assert r["late"] is False and r["last_run"]
    assert r["counts"] == {"runs": 1, "failed_runs": 0, "emails_sent": 1, "emails_failed": 0}
    assert [x["action"] for x in r["lines"]] == ["email.sent", "cron.run"]  # newest first, 30 days, system only

    db.query(AuditLog).filter(AuditLog.action == "cron.run").update({"at": utcnow() - timedelta(hours=27)})
    db.commit()
    assert admin.get("/api/admin/automations").json()["late"] is True


def test_a_failed_daily_run_leaves_a_warning(client, db, monkeypatch):
    def boom(*a, **kw):
        raise RuntimeError("database went away")

    monkeypatch.setattr(stoplist, "delete_due", boom)
    with pytest.raises(RuntimeError):
        client.get("/api/cron/reminders", headers=CRON)
    line = db.query(AuditLog).filter(AuditLog.action == "cron.failed").one()
    assert line.level == "warn" and "RuntimeError" in line.detail and "database went away" not in line.detail
    assert db.query(AuditLog).filter(AuditLog.action == "cron.run").count() == 0


def test_automations_need_a_signed_in_admin(client):
    assert client.get("/api/admin/automations", headers=H).status_code in (401, 403)
