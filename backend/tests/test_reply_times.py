"""LEAD-004 and DOC-004: no reply-time promise in public, and the chat replies match the site.

Replies are promised "në ditë pune" only. The internal handling times live in
docs/business/kerkesat-hyrese.md and are never shown to clients. The one written deadline is the
30 days for personal-data requests on /privatesia.
"""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FRONTEND = ROOT / "frontend" / "src"
BUSINESS = ROOT / "docs" / "business"
PRICES = json.loads((FRONTEND / "content" / "prices.json").read_text("utf-8"))

REPLY = r"(përgjigj\w*|kthejmë|reply|replies|respond\w*|answer\w*|get back|antwort\w*|melden)"
WHEN = (
    r"(brenda|within|in|innerhalb(?: von)?)\s+(\d+|një|dy|tri|one|two|a|an|einem|einer|zwei)\s*"
    r"(or[eë]\w*|minut\w*|dit\w*|hour\w*|minute\w*|day\w*|business days?|working days?|Stunde\w*|Minute\w*|Tag\w*|Werktag\w*)"
)
PROMISE = re.compile(REPLY + r"[^.\n]{0,60}?" + WHEN, re.I)


def _public_files():
    # the site, its translations and the site assistant; the admin is internal
    for path in FRONTEND.rglob("*"):
        if path.is_file() and path.suffix in {".tsx", ".ts", ".json", ".md"} and "admin" not in path.parts:
            yield path
    yield from (ROOT / "backend" / "app").glob("*.py")
    yield BUSINESS / "emails-sq.md"
    yield BUSINESS / "chat-replies-en.md"


def _replies(text: str) -> dict[str, str]:
    """{"B1": quoted text, ...} for set B."""
    out = {}
    for block in re.split(r"\n(?=### )", text.replace("\r\n", "\n")):
        m = re.match(r"### (B\d+)\.", block)
        if m:
            out[m.group(1)] = "\n".join(l[2:] for l in block.splitlines() if l.startswith("> "))
    return out


SQ = _replies((BUSINESS / "emails-sq.md").read_text("utf-8"))
EN = _replies((BUSINESS / "chat-replies-en.md").read_text("utf-8"))


def test_the_scan_covers_the_site():
    names = {p.name for p in _public_files()}
    assert {"Contact.tsx", "SiteChat.tsx", "ai.py", "en.json"} <= names


def test_no_reply_time_promise_in_public():
    found = []
    for path in _public_files():
        text = path.read_text("utf-8", errors="ignore")
        for m in PROMISE.finditer(text):
            if "privatesia" in path.parts and "30" in m.group():
                continue  # data-protection requests, the one public deadline
            found.append((str(path.relative_to(ROOT)), m.group()))
    assert not found, found


def test_the_objection_bank_has_twelve_replies_in_both_languages():
    want = [f"B{i}" for i in range(1, 13)]
    assert list(SQ) == want
    assert list(EN) == want
    assert all(SQ.values()) and all(EN.values())


def test_the_price_reply_quotes_the_site_prices():
    web = PRICES["web"]
    for text in (SQ["B2"], EN["B2"]):
        for key in ("start", "biznes", "dyqan"):
            assert re.search(rf"{web[key]['name']} [^.]*?{web[key]['eur']}\s?€|{web[key]['name']} [^.]*?€{web[key]['eur']}", text), (key, text)
        assert str(web["dyqan"]["products"]) in text
    assert "5 pages" in EN["B2"] and "10 pages" in EN["B2"]


def test_no_reply_offers_a_call_or_an_instalment_plan():
    call = re.compile(r"\b(ju thërrasim|ju telefonojmë|takim|call you|a call|meeting|video call)\b", re.I)
    found = [(k, m.group()) for d in (SQ, EN) for k, t in d.items() for m in [call.search(t)] if m]
    assert not found, found
    assert "50%" in SQ["B12"] and "50%" in EN["B12"]
