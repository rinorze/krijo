"""Business settings stored as JSON rows, with defaults that match the design."""

import copy
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import Setting

DEFAULTS: dict[str, dict[str, Any]] = {
    "business": {
        "name": "Krijo Studio",
        "nrb": "[NUMRI I BIZNESIT]",
        "email": "hello@krijo.studio",
        "phone": "[NUMRI I TELEFONIT]",
        "whatsapp": "+383 45 964 715",
        "viber": "+383 45 964 715",
        "address": "[ADRESA], Prishtinë, Kosovë",
        "bank": "[BANKA · IBAN]",
    },
    "money": {
        "default_lang": "sq",
        "currencies": ["EUR", "ALL", "MKD"],
        "timezone": "Europe/Belgrade",
        # how many units of each currency make 1 EUR, used for "≈ EUR" totals
        "fx": {"EUR": 1, "ALL": 98, "MKD": 61.5},
    },
    "booking": {
        # The studio works by chat only, so the public call-booking endpoints stay off unless this is turned on.
        "public": False,
        "days": [0, 1, 2, 3, 4],  # Monday = 0
        "from": "09:00",
        "to": "18:00",
        "length_min": 20,
        "buffer_min": 10,
        "max_per_day": 4,
        "min_notice_hours": 12,
        "horizon_days": 21,
        "meeting_url": "",
    },
    "billing": {
        "prefix": "KRJ-2026-",
        "next_number": 1,
        "terms_days": 14,
        "deposit_pct": 50,
        "vat": {
            "KS": {"rate": 18, "on": True},
            "AL": {"rate": 20, "on": True},
            "MK": {"rate": 18, "on": True},
        },
    },
    "offer": {"on": True, "pct": 20, "total": 10, "used": 0},
    "notifications": {
        "lead": True,
        "booking": True,
        "paid": True,
        "approval": True,
        "noshow": False,
        "message": True,
    },
}


def _merge(default: dict, stored: dict) -> dict:
    out = copy.deepcopy(default)
    for k, v in (stored or {}).items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = _merge(out[k], v)
        else:
            out[k] = v
    return out


def get_setting(db: Session, key: str) -> dict:
    row = db.get(Setting, key)
    return _merge(DEFAULTS.get(key, {}), row.value if row else {})


def get_all(db: Session) -> dict[str, dict]:
    rows = {r.key: r.value for r in db.scalars(select(Setting))}
    return {k: _merge(v, rows.get(k, {})) for k, v in DEFAULTS.items()}


def put_setting(db: Session, key: str, value: dict) -> dict:
    if key not in DEFAULTS:
        raise KeyError(key)
    merged = _merge(DEFAULTS[key], value)
    row = db.get(Setting, key)
    if row:
        row.value = merged
    else:
        db.add(Setting(key=key, value=merged))
    return merged


def lock_setting(db: Session, key: str) -> Setting:
    """Row-lock a setting for read-modify-write (invoice numbers, founding spots)."""
    row = db.scalar(select(Setting).where(Setting.key == key).with_for_update())
    if row is None:
        row = Setting(key=key, value=copy.deepcopy(DEFAULTS[key]))
        db.add(row)
        db.flush()
        row = db.scalar(select(Setting).where(Setting.key == key).with_for_update())
    return row
