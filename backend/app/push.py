"""Web Push to the owner's devices: the phone gets the same alerts as the email, a second after they happen."""

import json
import logging
import re

from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import get_settings
from .db import utcnow
from .models import PushSubscription

log = logging.getLogger("krijo.push")


def enabled() -> bool:
    s = get_settings()
    return bool(s.vapid_public_key and s.vapid_private_key)


def plain(html: str, limit: int = 160) -> str:
    """Email HTML rows into one short line for the lock screen."""
    text = re.sub(r"<(br|/p|/tr|/td)[^>]*>", " · ", html)
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"\s+", " ", text.replace("&nbsp;", " ").replace("&amp;", "&")).strip(" ·")
    text = re.sub(r"( · )+", " · ", text)
    return text[: limit - 1] + "…" if len(text) > limit else text


def send(db: Session, title: str, body: str, url: str = "/admin", tag: str | None = None) -> int:
    """Push to every saved device. Devices the push service says are gone (404/410) are removed."""
    if not enabled():
        return 0
    from pywebpush import WebPushException, webpush

    s = get_settings()
    payload = json.dumps({"title": title, "body": body, "url": url, "tag": tag or url})
    sent = 0
    for sub in list(db.scalars(select(PushSubscription))):
        try:
            webpush(
                subscription_info={"endpoint": sub.endpoint, "keys": {"p256dh": sub.p256dh, "auth": sub.auth}},
                data=payload,
                vapid_private_key=s.vapid_private_key,
                vapid_claims={"sub": s.vapid_subject},
                ttl=24 * 3600,
                timeout=6,
            )
            sub.last_ok_at = utcnow()
            sent += 1
        except WebPushException as e:
            status = getattr(e.response, "status_code", None)
            if status in (404, 410):
                db.delete(sub)
            else:
                log.warning("Push to %s failed: %s", sub.device or sub.id, status or e)
        except Exception:  # a dead network must never break the request that triggered the alert
            log.exception("Push to %s failed", sub.device or sub.id)
    db.commit()
    return sent
