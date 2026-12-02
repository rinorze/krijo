"""SEC-006: without an email provider in production, nothing secret ends up in the logs."""

import logging

from app import emails, notify
from app.config import get_settings


def test_production_fallback_logs_no_code_or_body(monkeypatch, capsys, caplog):
    s = get_settings()
    monkeypatch.setattr(s, "resend_api_key", "")
    monkeypatch.setattr(s, "vercel_env", "production")
    caplog.set_level(logging.DEBUG)
    assert notify.portal_code("arta@example.com", "482913") is False
    out = capsys.readouterr().out + caplog.text
    assert "482913" not in out
    assert "arta@example.com" not in out
    assert "Kodi vlen" not in out


def test_development_fallback_still_prints_for_local_sign_in(monkeypatch, capsys):
    s = get_settings()
    monkeypatch.setattr(s, "resend_api_key", "")
    monkeypatch.setattr(s, "vercel_env", "")
    assert emails.send_email("dev@example.com", "Kodi juaj: 123456", "Hyrja", "<p>123456</p>") is True
    assert "123456" in capsys.readouterr().out
