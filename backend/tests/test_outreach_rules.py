"""LEAD-030: the outreach templates keep the compliance checklist in docs/sdlc/05b-lead-gen-playbook.md §6.

Only what can be read from the text is checked here: who we are, an easy way out, no invented facts,
no VAT or invoice wording before registration, no fixed payment method, the public address, the
90-word limit, and that every message to a business that has not written to us stays locked.
"""

import re
from pathlib import Path

DOCS = Path(__file__).resolve().parents[2] / "docs"
OUTREACH = (DOCS / "business" / "outreach.md").read_text("utf-8")
EMAILS = (DOCS / "business" / "emails-sq.md").read_text("utf-8")

LOCKED = "MOS I DËRGO"
WAY_OUT = re.compile(r'"jo"|«jo»|"no"|„Nein“|say so|\bstop\b', re.I)


def _outreach_messages() -> list[tuple[str, str, str]]:
    """(section, label, text) for every code block in outreach.md."""
    out, section, label = [], "", ""
    for part in re.split(r"(```[^\n]*\n.*?```)", OUTREACH, flags=re.S):
        if part.startswith("```"):
            out.append((section, label, part.split("\n", 1)[1].rsplit("```", 1)[0]))
            continue
        for line in part.splitlines():
            if line.startswith("#"):
                section, label = line.lstrip("# ").strip(), ""
            elif line.startswith("**") or line.endswith(":"):
                label = line
    return out


def _email_messages() -> list[tuple[str, str]]:
    """(code and title, text) for every quoted message in emails-sq.md."""
    out = []
    for block in re.split(r"\n(?=### )", EMAILS)[1:]:
        title = block.splitlines()[0][4:]
        text = "\n".join(l[2:] for l in block.splitlines() if l.startswith("> "))
        if text:
            out.append((title, text))
    return out


def _first_messages() -> list[tuple[str, str]]:
    firsts = [(f"{s} / {l}", t) for s, l, t in _outreach_messages() if "Mesazhi i parë" in l or (s == "Mesazhi me koncept" and l in ("**Shqip**", "**English**"))]
    firsts += [(title, text) for title, text in _email_messages() if re.match(r"(A[135]|F\d+)\.", title)]
    return firsts


def _all_messages() -> list[tuple[str, str]]:
    return [(f"{s} / {l}", t) for s, l, t in _outreach_messages()] + _email_messages()


def test_the_templates_were_found():
    assert len(_outreach_messages()) >= 30
    assert len(_email_messages()) >= 40
    assert len(_first_messages()) >= 20


def test_every_first_message_says_who_we_are():
    # rule 5; the LinkedIn message goes after a connection note that already names the studio
    missing = [name for name, text in _first_messages() if "Krijo Studio" not in text and "pasi pranon lidhjen" not in name]
    assert not missing, missing


def test_every_first_message_gives_an_easy_way_out():
    # rule 6; introductions through people Rinori knows (A1, A3, A5) ask a favour, they don't sell
    missing = [name for name, text in _first_messages() if not name.startswith(("A1", "A3", "A5")) and not WAY_OUT.search(text)]
    assert not missing, missing


def test_first_messages_stay_under_90_words():
    long = [(name, len(text.split())) for name, text in _first_messages() if len(text.split()) >= 90]
    assert not long, long


def test_the_studio_is_placed_in_vushtrri():
    # rule 7: no invented facts, and the studio is not in Prishtina
    wrong = [name for name, text in _all_messages() if re.search(r"\b(nga|aus|in) Prishtin", text)]
    assert not wrong, wrong


def test_no_invented_claims():
    claims = re.compile(r"rekomanduar nga|recommended by|klientët tanë|our clients|garant|vite përvojë|years of experience|kompani e regjistruar", re.I)
    found = [(name, m.group()) for name, text in _all_messages() for m in [claims.search(text)] if m]
    assert not found, found


def test_no_vat_or_invoice_wording_before_registration():
    words = re.compile(r"TVSH|\bVAT\b|MwSt|faturë|invoice", re.I)
    found = [name for name, text in _all_messages() if words.search(text)]
    assert not found, found


def test_no_fixed_payment_method():
    found = [name for name, text in _all_messages() if re.search(r"transfer bankar|bank transfer|Überweisung", text, re.I)]
    assert not found, found
    assert not re.search(r"me transfer bankar|by bank transfer", OUTREACH)


def test_email_goes_out_from_the_public_address():
    assert "hello@" not in OUTREACH and "hello@" not in EMAILS


def test_every_message_to_a_business_that_has_not_written_is_locked():
    # cold first messages (outreach.md Rruga A and B, the concept message, set F) wait for the lawyer
    sections = {s for s, l, _ in _outreach_messages() if "Mesazhi i parë" in l or s == "Mesazhi me koncept"}
    for s in sections:
        body = OUTREACH.split(s, 1)[1].split("\n#", 1)[0]
        assert LOCKED in body, s
    assert LOCKED in EMAILS.split("## F.", 1)[1].split("### F1.", 1)[0]
