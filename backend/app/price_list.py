"""DASH-020: the price list the offer builder uses, from frontend/src/content/prices.json.

The deployed backend can't read the frontend folder, so PRICES is a copy; tests/test_proposals.py checks it is equal
to prices.json. To update after a price change: python -m app.price_list
"""

import json
import pprint
import sys
from pathlib import Path

SOURCE = Path(__file__).resolve().parents[2] / "frontend" / "src" / "content" / "prices.json"

# --- generated: do not edit by hand ---
PRICES = {'_note': 'The one price list for the site, the calculator, /cmimet.md and the site assistant (backend/app/ai.py is '
          'checked against it by backend/tests/test_prices_sync.py). Euro.',
 'web': {'start': {'name': 'Start', 'eur': 290, 'pages': 5, 'langs': 1, 'days': 7, 'supportDays': 30},
         'biznes': {'name': 'Biznes', 'eur': 490, 'pages': 10, 'langs': 2, 'days': 14, 'supportDays': 60},
         'dyqan': {'name': 'Dyqan', 'eur': 790, 'pages': 20, 'langs': 2, 'days': 21, 'supportDays': 90, 'products': 50},
         'custom': {'name': 'Me porosi', 'fromEur': 1200},
         'redesign': {'name': 'Ridizajn', 'eur': 290, 'pages': 10, 'langs': 1, 'days': 10}},
 'addons': {'page': 30,
            'lang': 60,
            'booking': 90,
            'blog': 80,
            'copyPerPage': 15,
            'photo': 120,
            'migration': 60,
            'email': 20,
            'rushPct': 30},
 'care': {'baza': 100, 'standard': 150, 'plus': 250},
 'ai': {'days': 14,
        'extraPer100': 10,
        'start': {'name': 'Start', 'eur': 190, 'monthly': 100, 'chats': 500},
        'rezervime': {'name': 'Rezervime', 'eur': 390, 'monthly': 150, 'chats': 1500},
        'pro': {'name': 'Pro', 'eur': 690, 'monthly': 250, 'chats': 5000}},
 'brand': {'logo': 120, 'identity': 290},
 'social': {'monthly': 150},
 'google': {'start': 80, 'seoMonthly': 120},
 'hourly': 20,
 'ngoPct': 15}
# --- end generated ---


def catalog() -> list[dict]:
    """Every line the offer builder can add. `package` lines are what the rush fee is counted on (proposal-sq.md:
    "+30% e çmimit të paketës"); `monthly` lines are plans billed every month and not part of the one-off total."""
    P = PRICES
    w, a = P["web"], P["addons"]
    out = []
    for key in ("start", "biznes", "dyqan", "redesign"):
        x = w[key]
        out.append({"key": f"web.{key}", "name": f"Paketa {x['name']}", "unit_eur": x["eur"], "package": True, "monthly": False, "per": ""})
    for key, name, per in (
        ("page", "Faqe shtesë", "faqe"),
        ("lang", "Gjuhë shtesë", ""),
        ("booking", "Sistem rezervimesh", ""),
        ("blog", "Blog", ""),
        ("copyPerPage", "Shkrimi i teksteve", "faqe"),
        ("photo", "Fotografim", ""),
        ("migration", "Bartja e përmbajtjes nga faqja e vjetër", ""),
        ("email", "Email biznesi me domenin tuaj (konfigurim)", ""),
    ):
        out.append({"key": f"addons.{key}", "name": name, "unit_eur": a[key], "package": False, "monthly": False, "per": per})
    out.append({"key": "google.start", "name": "Profili në Google Business", "unit_eur": P["google"]["start"], "package": False, "monthly": False, "per": ""})
    out.append({"key": "brand.logo", "name": "Logo", "unit_eur": P["brand"]["logo"], "package": False, "monthly": False, "per": ""})
    out.append({"key": "brand.identity", "name": "Identitet i plotë vizual", "unit_eur": P["brand"]["identity"], "package": False, "monthly": False, "per": ""})
    for key in ("start", "rezervime", "pro"):
        x = P["ai"][key]
        out.append({"key": f"ai.{key}", "name": f"Asistenti AI {x['name']} (ngritja)", "unit_eur": x["eur"], "package": False, "monthly": False, "per": ""})
        out.append({"key": f"ai.{key}.monthly", "name": f"Asistenti AI {x['name']}", "unit_eur": x["monthly"], "package": False, "monthly": True, "per": "muaj"})
    for key, name in (("baza", "Baza"), ("standard", "Standard"), ("plus", "Plus")):
        out.append({"key": f"care.{key}", "name": f"Plani i mirëmbajtjes {name}", "unit_eur": P["care"][key], "package": False, "monthly": True, "per": "muaj"})
    out.append({"key": "social.monthly", "name": "Menaxhimi i rrjeteve sociale", "unit_eur": P["social"]["monthly"], "package": False, "monthly": True, "per": "muaj"})
    out.append({"key": "google.seoMonthly", "name": "SEO", "unit_eur": P["google"]["seoMonthly"], "package": False, "monthly": True, "per": "muaj"})
    out.append({"key": "hourly", "name": "Punë me orë", "unit_eur": P["hourly"], "package": False, "monthly": False, "per": "orë"})
    return out


def rush_pct() -> int:
    return PRICES["addons"]["rushPct"]


if __name__ == "__main__":
    data = json.loads(SOURCE.read_text("utf-8"))
    me = Path(__file__)
    text = me.read_text("utf-8")
    start, end = "# --- generated: do not edit by hand ---\n", "# --- end generated ---\n"
    a, b = text.index(start) + len(start), text.index(end)
    me.write_text(text[:a] + "PRICES = " + pprint.pformat(data, width=120, sort_dicts=False) + "\n" + text[b:], "utf-8", newline="\n")
    print("updated PRICES from prices.json", file=sys.stderr)
