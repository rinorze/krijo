"""No VAT wording on the public side until the studio is registered (05a lawyer flag, LEAD-030).

The site, its translations, the site assistant and prices.json say prices in euro, without "TVSH", "VAT"
or "MwSt". Invoices are switched off (INVOICES_ENABLED) and live in the admin, so they are not checked.
"""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "frontend" / "src"
VAT = re.compile(r"\bTVSH\b|\bVAT\b|MwSt|Mehrwertsteuer", re.I)


def _public_files():
    for p in SRC.rglob("*"):
        if not p.is_file() or p.suffix not in {".ts", ".tsx", ".json", ".md"}:
            continue
        if "admin" in p.parts or p.name.startswith("Invoice"):
            continue
        yield p
    yield ROOT / "backend" / "app" / "ai.py"


def test_the_scan_covers_the_site_and_the_assistant():
    names = {p.name for p in _public_files()}
    assert {"prices.json", "en.json", "de.json", "Pricing.tsx", "ai.py"} <= names


def test_no_vat_wording_in_public():
    found = []
    for p in _public_files():
        for n, line in enumerate(p.read_text("utf-8", errors="ignore").splitlines(), 1):
            if VAT.search(line) and not line.lstrip().startswith("//"):
                found.append(f"{p.relative_to(ROOT)}:{n}")
    assert not found, found
