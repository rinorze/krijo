"""DES-002: the light greys #878E99 and #9AA0A9 are for icons, borders, disabled items and large
headings only. On white they are about 3:1, which WCAG accepts only for text of 24px and up.
Small text uses #5B6270.

Checked where size and colour sit together: inline React styles and single CSS rules.
"""

import re
from pathlib import Path

SRC = Path(__file__).resolve().parents[2] / "frontend" / "src"
LIGHT = r"#(?:878E99|9AA0A9)"
INLINE = re.compile(r"style=\{\{([^}]*)\}\}")
RULE = re.compile(r"\{([^{}]*)\}")


def _site_files(suffix):
    return [p for p in SRC.rglob(f"*{suffix}") if "gen" not in p.parts and "admin" not in p.parts]


def _small_light_text(block: str, size: str, colour: str) -> bool:
    m = re.search(size, block)
    return bool(m and re.search(colour, block, re.I) and float(m.group(1)) < 24)


def test_the_scan_finds_the_site():
    names = {p.name for p in _site_files(".tsx")}
    assert {"Main.tsx", "Pricing.tsx", "SiteFooter.tsx"} <= names


def test_no_small_text_in_light_grey_inline():
    found = [
        (p.name, m.group(1).strip()[:80])
        for p in _site_files(".tsx")
        for m in INLINE.finditer(p.read_text("utf-8"))
        if _small_light_text(m.group(1), r'fontSize:\s*"(\d+(?:\.\d+)?)px"', rf'color:\s*"{LIGHT}"')
    ]
    assert not found, found


def test_no_small_text_in_light_grey_css():
    found = [
        (p.name, m.group(1).strip()[:80])
        for p in _site_files(".css")
        for m in RULE.finditer(p.read_text("utf-8"))
        if _small_light_text(m.group(1), r"font-size:\s*(\d+(?:\.\d+)?)px", rf"(?<![-\w])color:\s*{LIGHT}")
    ]
    assert not found, found
