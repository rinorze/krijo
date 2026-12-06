"""WEB-026: what the site says about ownership and stopping halfway matches the agreement.

The answers on /cmimet and /kontakt repeat sections 9.1, 11.3 and 12.1 of docs/business/contract-sq.md.
If the lawyer changes those sections, this test fails and the site text has to follow.
"""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONTRACT = (ROOT / "docs" / "business" / "contract-sq.md").read_text("utf-8")
PRICING = (ROOT / "frontend" / "src" / "dc" / "Pricing.tsx").read_text("utf-8")
CONTACT = (ROOT / "frontend" / "src" / "dc" / "Contact.tsx").read_text("utf-8")


def _answer(source: str, question: str) -> str:
    m = re.search(re.escape(question) + r'",\s*a:\s*"([^"]+)"', source)
    assert m, question
    return m.group(1)


def test_the_contract_still_says_what_the_site_repeats():
    assert "9.1. Domeni regjistrohet **në emrin e Klientit**" in CONTRACT
    assert "12.1. Pas **pagesës së plotë**, Klienti bëhet pronar i:" in CONTRACT
    assert "Klienti paguan punën e bërë deri në datën e ndërprerjes" in CONTRACT
    assert "por jo më shumë se çmimi total. Paradhënia zbritet nga kjo shumë." in CONTRACT
    assert "Krijo Studio i dorëzon Klientit punën e bërë deri atëherë" in CONTRACT


def test_ownership_answer_is_the_same_on_both_pages_and_waits_for_full_payment():
    on_pricing = _answer(PRICING, "E kujt është faqja?")
    assert on_pricing == _answer(CONTACT, "E kujt është faqja?")
    assert "Domeni regjistrohet në emrin tuaj" in on_pricing
    assert "Pas pagesës së plotë" in on_pricing


def test_stopping_answer_follows_section_11():
    a = _answer(PRICING, "Po nëse dua të ndalem në mes?")
    for part in ("me shkrim", "punën e bërë", "jo më shumë se çmimi i ofertës", "paradhënia zbritet", "marrëveshja"):
        assert part in a, part


AI = (ROOT / "frontend" / "src" / "dc" / "Ai.tsx").read_text("utf-8")
SHEETS = (ROOT / "docs" / "business" / "papers" / "sherbimet.md").read_text("utf-8")


def test_chatbot_hand_off_answers_follow_the_service_sheet():
    # WEB-024: the chatbot sheet says it hands over to a person and leaves outside fees out of the offer
    assert "ia kalon bisedën një personi kur duhet" in SHEETS
    assert "tarifat e jashtme që nuk figurojnë në ofertë" in SHEETS
    assert "Caktoni personin që merr bisedën" in SHEETS
    hand_off = _answer(AI, "Kur ia kalon bisedën një njeriu?")
    assert "personi që caktoni ju" in hand_off
    fees = _answer(AI, "A përfshihen tarifat e WhatsApp-it?")
    assert "nuk përfshihen, përveç nëse shkruhen në ofertë" in fees
