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
        "paid": True,
        "approval": True,
        "message": True,
        "chat": True,
    },
    # The chat bubble on the public site. Quick questions answer from this text, with no AI call.
    # Prices here are checked against frontend/src/content/prices.json by tests/test_prices_sync.py.
    "chat": {
        "on": True,
        "ai_on": True,
        "greeting": "Përshëndetje! Zgjidhni një pyetje më poshtë ose shkruani tuajën.",
        "quick": [
            {
                "id": "cmimi",
                "q": "Sa kushton një uebsajt?",
                "a": "Paketat tona për uebsajte:\n• Start €290, deri në 5 faqe\n• Biznes €490, deri në 10 faqe dhe 2 gjuhë\n"
                "• Dyqan €790, deri në 50 produkte\nÇmimet janë pa TVSH. Pagesa: 50% në fillim, 50% në lansim. "
                "Të gjitha detajet: krijo.studio/cmimet",
            },
            {
                "id": "koha",
                "q": "Sa kohë zgjat?",
                "a": "Start është gati për rreth 7 ditë, Biznes për rreth 14 ditë dhe Dyqan për rreth 21 ditë. "
                "Afatin e saktë jua shkruajmë në ofertë.",
            },
            {
                "id": "si",
                "q": "Si punojmë?",
                "a": "Punojmë vetëm me shkrim: WhatsApp, Viber ose email, pa thirrje. Ju plotësoni një pyetësor të shkurtër, "
                "ne ju dërgojmë ofertën me çmim fiks me shkrim, dhe ju e pranoni vetëm nëse ju bind.",
            },
            {
                "id": "auditim",
                "q": "Auditim falas",
                "a": "Ju bëjmë një auditim falas të faqes suaj: shpejtësia në telefon, si dukeni në Google dhe ku humbni klientë. "
                "E merrni me shkrim, pa asnjë detyrim. Plotësoni formularin: krijo.studio/#auditimi",
            },
            {
                "id": "chatbot",
                "q": "Chatbot AI për biznesin tim",
                "a": "Një asistent AI u përgjigjet klientëve tuaj në faqe, në çdo orë. Paketat: Start €190 + €29/muaj, "
                "Rezervime €390 + €49/muaj, Pro €690 + €99/muaj. Gati për rreth 14 ditë. Provojeni: krijo.studio/ai",
            },
        ],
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
