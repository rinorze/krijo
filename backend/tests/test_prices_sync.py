"""The site assistant's facts must quote the same prices as the website (frontend/src/content/prices.json)."""

import json
import re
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


def _assistant_texts() -> list[str]:
    """Everything the assistant can say about Krijo: its facts (one per line) and its scripted answers."""
    from app.ai import FALLBACK_DEFAULT, FALLBACK_RULES
    from app.site_settings import DEFAULTS

    return [
        *KRIJO_FACTS.splitlines(),
        *(answer for _, answer in FALLBACK_RULES),
        FALLBACK_DEFAULT,
        *(q["a"] for q in DEFAULTS["chat"]["quick"]),
    ]


def test_every_identity_price_is_the_identity_price():
    # the logo alone is cheaper, so "logo dhe identitet €120" would undersell the identity
    quoted = [p for text in _assistant_texts() for p in re.findall(r"identitet[^€]*(€[\d.]*\d)", text)]
    assert quoted and set(quoted) == {eur(PRICES["brand"]["identity"])}


def test_the_founding_discount_is_always_tied_to_the_case_study():
    offers = [text for text in _assistant_texts() if "20% zbritje" in text]
    assert offers and not [text for text in offers if "rast studimi" not in text]


def test_the_assistant_names_no_fixed_payment_method():
    # the split is fixed at 50/50; how the client pays is agreed with each client
    assert not [text for text in _assistant_texts() if "transfer" in text.lower()]


def test_the_assistant_promises_no_reply_time():
    assert not [text for text in _assistant_texts() if re.search(r"përgjigje brenda \d", text.lower())]


def test_every_monthly_price_starts_at_100():
    from app.cli import TEMPLATES

    care, a = PRICES["care"], PRICES["ai"]
    assert [care["baza"], care["standard"], care["plus"]] == [100, 150, 250]
    assert [a[k]["monthly"] for k in ("start", "rezervime", "pro")] == [100, 150, 250]
    assert PRICES["social"]["monthly"] >= 100 and PRICES["google"]["seoMonthly"] >= 100
    low = [t["name"] for t in TEMPLATES if 0 < t["monthly_eur"] < 100]
    assert not low, f"project templates below 100 a month: {low}"


def test_scripted_chat_and_brand_kit_quote_the_site_prices():
    from app.ai import FALLBACK_RULES

    a = PRICES["ai"]
    plans = [f"{a[k]['name']} {eur(a[k]['eur'])} + {eur(a[k]['monthly'])}/muaj" for k in ("start", "rezervime", "pro")]
    rules = " ".join(text for _, text in FALLBACK_RULES)
    kit = (Path(__file__).resolve().parents[2] / "frontend" / "src" / "admin" / "kitData.ts").read_text("utf-8")
    care_from = f"nga {eur(PRICES['care']['baza'])}/muaj"
    assert all(p in rules for p in plans)
    assert f"Chatbot-i AI nga {eur(a['start']['eur'])} + {eur(a['start']['monthly'])}/muaj" in rules
    assert plans[0].replace(" ", ": ", 1) in kit and care_from in kit
    assert f"Mirëmbajtje opsionale {care_from}" in KRIJO_FACTS
