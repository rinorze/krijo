"""TEST-009: every /en and /de URL is served with <html lang="en"> / <html lang="de"> (SEO-001).

There is no app/layout.tsx. Each top-level folder of frontend/src/app has its own root layout that
renders components/RootDocument.tsx with a fixed lang, so the raw HTML is right without a script.
This checks that structure: one root layout per folder, the expected lang, and no nested layout
or page that renders a second <html>.
"""

import re
from pathlib import Path

APP = Path(__file__).resolve().parents[2] / "frontend" / "src" / "app"
ROOT_LAYOUTS = {"(site)": "sq", "en": "en", "de": "de", "admin": "en", "portal": "sq"}
LANG = re.compile(r'<RootDocument\s+lang="(\w+)"')


def test_there_is_no_shared_root_layout():
    # a root app/layout.tsx would wrap every language in one <html>
    assert not (APP / "layout.tsx").exists()


def test_each_root_layout_sets_its_language():
    for folder, lang in ROOT_LAYOUTS.items():
        text = (APP / folder / "layout.tsx").read_text("utf-8")
        assert LANG.findall(text) == [lang], folder


def test_no_page_or_nested_layout_renders_another_html():
    roots = {APP / folder / "layout.tsx" for folder in ROOT_LAYOUTS}
    found = [
        str(p.relative_to(APP))
        for p in APP.rglob("*.tsx")
        if p not in roots and p.name != "global-not-found.tsx" and re.search(r"<html\b|<RootDocument\b", p.read_text("utf-8"))
    ]
    assert not found, found


def test_every_en_and_de_page_sits_under_its_language_layout():
    # each folder that serves pages must be one of the root folders above
    pages = [p for p in APP.rglob("page.tsx")]
    assert any(p.is_relative_to(APP / "en") for p in pages) and any(p.is_relative_to(APP / "de") for p in pages)
    stray = [str(p.relative_to(APP)) for p in pages if p.relative_to(APP).parts[0] not in ROOT_LAYOUTS]
    assert not stray, stray


def test_the_english_and_german_sites_have_the_same_pages():
    # German URLs are translated (preise, projekte), so compare the number of pages
    assert len(list((APP / "en").rglob("page.tsx"))) == len(list((APP / "de").rglob("page.tsx")))
