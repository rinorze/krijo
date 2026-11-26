"""The site assistant's facts must quote the same prices as the website (frontend/src/content/prices.json)."""

import json
from pathlib import Path

from app.ai import KRIJO_FACTS

PRICES = json.loads((Path(__file__).resolve().parents[2] / "frontend" / "src" / "content" / "prices.json").read_text("utf-8"))


def eur(n: int) -> str:
    return "€" + f"{n:,}".replace(",", ".")


def test_assistant_quotes_the_site_prices():
    w, a = PRICES["web"], PRICES["ai"]
    expected = [
        f"Start {eur(w['start']['eur'])}",
        f"Biznes {eur(w['biznes']['eur'])}",
        f"Dyqan {eur(w['dyqan']['eur'])}",
        f"deri në {w['dyqan']['products']} produkte",
        f"Me porosi nga {eur(w['custom']['fromEur'])}",
        f"faqe shtesë {eur(PRICES['addons']['page'])}",
        f"gjuhë shtesë {eur(PRICES['addons']['lang'])}",
        f"rezervime online {eur(PRICES['addons']['booking'])}",
        f"blog {eur(PRICES['addons']['blog'])}",
        f"shkrim teksti {eur(PRICES['addons']['copyPerPage'])}/faqe",
        f"afat i shpejtë +{PRICES['addons']['rushPct']}%",
        f"Migrim nga uebsajti i vjetër {eur(PRICES['addons']['migration'])}",
        f"email profesional {eur(PRICES['addons']['email'])}",
        f"Bazë {eur(PRICES['care']['baza'])}",
        f"Standard {eur(PRICES['care']['standard'])}",
        f"Plus {eur(PRICES['care']['plus'])}",
        f"rreth {a['days']} ditë",
        f"Logo {eur(PRICES['brand']['logo'])}",
        f"identitet i plotë {eur(PRICES['brand']['identity'])}",
        f"sociale {eur(PRICES['social']['monthly'])}/muaj",
        f"Google Business {eur(PRICES['google']['start'])}",
        f"SEO mujor {eur(PRICES['google']['seoMonthly'])}/muaj",
        f"{eur(PRICES['hourly'])}/orë",
    ]
    for key in ("start", "rezervime", "pro"):
        t = a[key]
        expected.append(f"{t['name']} {eur(t['eur'])} + {eur(t['monthly'])}/muaj ({t['chats']:,} biseda)".replace(",", "."))
    missing = [e for e in expected if e not in KRIJO_FACTS]
    assert not missing, f"backend/app/ai.py is out of date with prices.json: {missing}"


def test_chat_quick_answers_quote_the_site_prices():
    from app.site_settings import DEFAULTS

    answers = {q["id"]: q["a"] for q in DEFAULTS["chat"]["quick"]}
    w, a = PRICES["web"], PRICES["ai"]
    for t in ("start", "biznes", "dyqan"):
        assert f"{w[t]['name']} {eur(w[t]['eur'])}" in answers["cmimi"]
        assert f"rreth {w[t]['days']} ditë" in answers["koha"]
    for t in ("start", "rezervime", "pro"):
        assert f"{a[t]['name']} {eur(a[t]['eur'])} + {eur(a[t]['monthly'])}/muaj" in answers["chatbot"]
    assert f"rreth {a['days']} ditë" in answers["chatbot"]
