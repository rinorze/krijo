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


# ---------------------------------------------------------------- TEST-010: package scope, payment split, papers


def test_assistant_states_each_packages_scope_and_days():
    w = PRICES["web"]
    lines = {t: next(l for l in KRIJO_FACTS.splitlines() if l.startswith(f"- {w[t]['name']} {eur(w[t]['eur'])}:")) for t in ("start", "biznes", "dyqan")}
    for t in ("start", "biznes"):
        assert f"deri në {w[t]['pages']} faqe" in lines[t], t
        assert f"{w[t]['langs']} gjuhë" in lines[t], t
    assert f"deri në {w['dyqan']['products']} produkte" in lines["dyqan"]
    for t, line in lines.items():
        assert f"rreth {w[t]['days']} ditë" in line, t
        assert f"{w[t]['supportDays']} ditë mbështetje" in line, t


def test_assistant_states_the_50_50_split_and_no_instalments():
    assert "50% në fillim, 50% para lansimit" in KRIJO_FACTS
    assert "nuk ka këste" in KRIJO_FACTS
    other = [t for t in _assistant_texts() if re.search(r"\b(?!50%)\d{1,2}% (?:në fillim|paradhëni)", t)]
    assert not other, other


def _paper_eur(n: int) -> str:
    return f"{n:,}".replace(",", ".") + " €"


def _read(*parts: str) -> str:
    return (Path(__file__).resolve().parents[2] / "docs" / "business" / Path(*parts)).read_text("utf-8")


def test_client_papers_quote_the_site_prices():
    w, a = PRICES["web"], PRICES["ai"]
    services = _read("papers", "sherbimet.md")
    expected = [
        f"Start {_paper_eur(w['start']['eur'])}, Biznes {_paper_eur(w['biznes']['eur'])}",
        f"Dyqan {_paper_eur(w['dyqan']['eur'])}",
        f"Ridizajn {_paper_eur(w['redesign']['eur'])}",
        f"Me porosi nga {_paper_eur(w['custom']['fromEur'])}",
        f"Çdo 100 biseda shtesë kushtojnë {_paper_eur(a['extraPer100'])}",
        f"Google Business {_paper_eur(PRICES['google']['start'])} një herë. SEO {_paper_eur(PRICES['google']['seoMonthly'])}/muaj",
        f"{_paper_eur(PRICES['social']['monthly'])}/muaj",
        f"Baza {_paper_eur(PRICES['care']['baza'])}, Standard {_paper_eur(PRICES['care']['standard'])}, Plus {_paper_eur(PRICES['care']['plus'])}",
        f"**Çmimi.** {_paper_eur(PRICES['brand']['logo'])}",
        f"**Çmimi.** {_paper_eur(PRICES['brand']['identity'])}",
    ]
    plan = "{name} {eur} dhe {monthly}/muaj për deri në {chats}"
    for k in ("start", "rezervime", "pro"):
        t = a[k]
        expected.append(plan.format(name=t["name"], eur=_paper_eur(t["eur"]), monthly=_paper_eur(t["monthly"]), chats=f"{t['chats']:,}".replace(",", ".")))
    missing = [e for e in expected if e not in services]
    assert not missing, f"docs/business/papers/sherbimet.md is out of date with prices.json: {missing}"
    assert "50% në fillim dhe 50% pasi ta miratoni versionin final" in services


def test_proposal_template_quotes_the_site_prices():
    w, a, ad = PRICES["web"], PRICES["ai"], PRICES["addons"]
    sq = _read("proposal-sq.md")
    expected = [
        f"**Start: {_paper_eur(w['start']['eur'])}**",
        f"**Biznes: {_paper_eur(w['biznes']['eur'])}**",
        f"**Dyqan (dyqan online): {_paper_eur(w['dyqan']['eur'])}**",
        f"**Ridizajn: {_paper_eur(w['redesign']['eur'])}**",
        f"**Me porosi: nga {_paper_eur(w['custom']['fromEur'])}**",
        f"| Faqe shtesë | {_paper_eur(ad['page'])} / faqe |",
        f"| Gjuhë shtesë | {_paper_eur(ad['lang'])} |",
        f"| Sistem rezervimesh | {_paper_eur(ad['booking'])} |",
        f"| Blog | {_paper_eur(ad['blog'])} |",
        f"| Shkrimi i teksteve | {_paper_eur(ad['copyPerPage'])} / faqe |",
        f"| Logo | {_paper_eur(PRICES['brand']['logo'])} |",
        f"| Identitet i plotë vizual | {_paper_eur(PRICES['brand']['identity'])} |",
        f"Biseda shtesë: {_paper_eur(a['extraPer100'])} për çdo 100",
        f"Punë shtesë: {_paper_eur(PRICES['hourly'])}/orë",
        f"[{a['start']['monthly']} / {a['rezervime']['monthly']} / {a['pro']['monthly']}] € / muaj",
    ]
    for k in ("start", "rezervime", "pro"):
        t = a[k]
        chats = f"{t['chats']:,}".replace(",", ".")
        expected.append(f"- {t['name']}: {_paper_eur(t['eur'])} + {_paper_eur(t['monthly'])}/muaj, deri në {chats} biseda")
    missing = [e for e in expected if e not in sq]
    assert not missing, f"docs/business/proposal-sq.md is out of date with prices.json: {missing}"

def test_saved_replies_quote_the_site_prices_and_promise_no_day():
    # DASH-006: the WhatsApp / inbox saved replies are copied as they are, so they must match the site
    w = PRICES["web"]
    replies = (Path(__file__).resolve().parents[2] / "frontend" / "src" / "admin" / "savedReplies.ts").read_text("utf-8")
    assert f"Start: {eur(w['start']['eur'])}, deri në {w['start']['pages']} faqe, gati për rreth {w['start']['days']} ditë" in replies
    assert f"Biznes: {eur(w['biznes']['eur'])}, deri në {w['biznes']['pages']} faqe dhe {w['biznes']['langs']} gjuhë, rreth {w['biznes']['days']} ditë" in replies
    assert f"Dyqan: {eur(w['dyqan']['eur'])}, deri në {w['dyqan']['products']} produkte, rreth {w['dyqan']['days']} ditë" in replies
    assert "50% në fillim, 50% para lansimit" in replies
    assert not re.search(r"\[DIT|brenda \[|within \[", replies, re.I), "a saved reply promises a reply time"
