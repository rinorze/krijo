"""Outgoing email through the Resend HTTP API. Without RESEND_API_KEY, emails are printed to the log instead."""

import base64
import html
import logging

import httpx

from .config import get_settings

log = logging.getLogger("krijo.email")

NAVY = "#0B2A5C"


def _layout(title: str, body_html: str, footer: str = "") -> str:
    footer = footer or "Krijo Studio · Vushtrri · krijo.studio"
    return f"""<!doctype html><html lang="sq"><body style="margin:0;background:#F4F5F7;padding:24px 12px;
font-family:Inter,-apple-system,Segoe UI,Roboto,sans-serif;color:#111318">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#FFFFFF;
border:1px solid #E6E8EC;border-radius:12px">
<tr><td style="padding:24px 28px 8px;font-size:15px;font-weight:600;letter-spacing:-0.01em">
<span style="display:inline-block;width:18px;height:18px;border-radius:5px;background:{NAVY};vertical-align:-3px;margin-right:8px"></span>Krijo Studio</td></tr>
<tr><td style="padding:8px 28px 4px"><h1 style="margin:0;font-size:20px;line-height:1.3;letter-spacing:-0.02em">{html.escape(title)}</h1></td></tr>
<tr><td style="padding:8px 28px 24px;font-size:15px;line-height:1.6;color:#2A2E35">{body_html}</td></tr>
</table>
<p style="font-size:12px;color:#8A919C;margin:16px 0 0">{footer}</p>
</td></tr></table></body></html>"""


def button(label: str, url: str) -> str:
    return (
        f'<p style="margin:20px 0 4px"><a href="{html.escape(url)}" style="display:inline-block;background:{NAVY};'
        f'color:#FFFFFF;text-decoration:none;font-weight:600;padding:11px 18px;border-radius:8px">{html.escape(label)}</a></p>'
    )


def p(text: str) -> str:
    return f'<p style="margin:0 0 12px">{html.escape(text)}</p>'


def rows(pairs: list[tuple[str, str]]) -> str:
    cells = "".join(
        f'<tr><td style="padding:6px 12px 6px 0;color:#6E7580;white-space:nowrap;vertical-align:top">{html.escape(k)}</td>'
        f'<td style="padding:6px 0">{html.escape(v)}</td></tr>'
        for k, v in pairs
        if v
    )
    return f'<table role="presentation" cellpadding="0" cellspacing="0" style="font-size:14px;margin:8px 0 12px">{cells}</table>'


def send_email(
    to: str | list[str],
    subject: str,
    title: str,
    body_html: str,
    *,
    reply_to: str | None = None,
    attachments: list[tuple[str, bytes, str]] | None = None,
) -> bool:
    """Send a branded email. Returns True if handed to the provider (or logged in development)."""
    settings = get_settings()
    recipients = [to] if isinstance(to, str) else list(to)
    recipients = [r for r in recipients if r]
    if not recipients:
        return False
    page = _layout(title, body_html)
    if not settings.resend_api_key:
        if settings.is_production:
            # Never log who it was for or what it said: subjects and bodies can carry portal codes (SEC-006).
            log.error("EMAIL NOT SENT: RESEND_API_KEY is missing (%d recipient(s))", len(recipients))
            return False
        log.warning("EMAIL (not sent, no RESEND_API_KEY) to=%s subject=%s", recipients, subject)
        print(f"\n--- email to {recipients}: {subject}\n{body_html}\n---\n", flush=True)
        return True
    payload: dict = {"from": settings.email_from, "to": recipients, "subject": subject, "html": page}
    if reply_to:
        payload["reply_to"] = reply_to
    if attachments:
        payload["attachments"] = [
            {"filename": name, "content": base64.b64encode(data).decode(), "content_type": ctype}
            for name, data, ctype in attachments
        ]
    try:
        r = httpx.post(
            "https://api.resend.com/emails",
            json=payload,
            headers={"Authorization": f"Bearer {settings.resend_api_key}"},
            timeout=10,
        )
        if r.status_code >= 300:
            log.error("Resend error %s: %s", r.status_code, r.text[:500])
            return False
        return True
    except httpx.HTTPError as exc:
        log.error("Resend request failed: %s", exc)
        return False
