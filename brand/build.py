"""Builds the Krijo Studio brand pack: logo files and social images.

Run from the repo root:  python brand/build.py [output folder]
The logo itself comes from the SVG masters in brand/logo/svg/ (made by brand/logo/build_logo.py).
Needs Python Playwright with Chrome installed. Every PNG is drawn from the HTML in this file with Inter, so
editing a line of text here and re-running regenerates the image.

The files land in frontend/public/brand/, so the site serves them: the admin "Brand kit" page shows and
downloads them, and the email signature loads its logo from krijo.studio/brand/logo/krijo-mark-96.png.
"""

import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
OUT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parent / "frontend" / "public" / "brand"
NAVY, INK, BLUE, TINT = "#0B2A5C", "#111318", "#2458B3", "#EDF2FF"


def master(name: str) -> str:
    return (HERE / "logo" / "svg" / f"{name}.svg").read_text(encoding="utf-8").strip()


def art(name: str, height: int) -> str:
    """A master logo file placed at a fixed height."""
    return master(name).replace("<svg ", f'<svg style="display:block;height:{height}px;width:auto" ', 1)


def mark(size: int, name: str = "krijo-icon") -> str:
    """The icon: a tall K on a low bar, on a rounded tile."""
    return art(name, size)


PAGE = """<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=block">
<style>*{{box-sizing:border-box;margin:0}}html,body{{background:transparent}}
body{{font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased}}
#c{{width:{w}px;height:{h}px;{style}}}</style></head><body><div id="c">{body}</div></body></html>"""

CENTER = "display:flex;align-items:center;justify-content:center"
COVER_1 = "Dizajnojmë faqe interneti për biznese të vogla."
COVER_2 = "Çmimin dhe afatin i merrni me shkrim."



def cover(size: int, small: int, bar: int) -> str:
    """The approved Facebook intro, standing on the low bar from the icon. The text stays central for phone crops."""
    if small:
        text = (
            f'<span style="font:600 {size}px/1.08 Inter;letter-spacing:-.045em;color:{NAVY}">Dizajnojmë faqe interneti<br>'
            f'për biznese të vogla.</span><span style="font:500 {small}px Inter;color:{BLUE}">{COVER_2}</span>'
        )
    else:
        text = f'<span style="font:600 {size}px/1.15 Inter;letter-spacing:-.035em;color:{NAVY}">{COVER_1}</span>'
    return (
        f'<div style="height:100%;display:flex;flex-direction:column"><div style="flex:1;{CENTER};flex-direction:column;'
        f'gap:{small * 0.8:.0f}px;text-align:center">{text}</div><div style="height:{bar}px;background:{NAVY}"></div></div>'
    )


# name, width, height, scale, container style, inner HTML
IMAGES = [
    # logo files
    ("logo/krijo-mark-512.png", 512, 512, 1, "", mark(512)),
    ("logo/krijo-mark-1024.png", 1024, 1024, 1, "", mark(1024)),
    ("logo/krijo-mark-white-512.png", 512, 512, 1, "", mark(512, "krijo-icon-white")),
    ("logo/krijo-mark-96.png", 48, 48, 2, "", mark(48)),  # email signature, shown at 48px
    ("logo/krijo-logo-on-white.png", 720, 200, 2, f"background:#fff;{CENTER}", art("krijo-logo-horizontal-navy", 64)),
    ("logo/krijo-logo-on-navy.png", 720, 200, 2, f"background:{NAVY};{CENTER}", art("krijo-logo-horizontal-white", 64)),
    ("logo/krijo-logo-transparent.png", 720, 200, 2, CENTER, art("krijo-logo-horizontal-navy", 64)),
    ("logo/krijo-logo-stacked-on-white.png", 600, 500, 2, f"background:#fff;{CENTER}", art("krijo-logo-navy", 350)),
    ("logo/krijo-logo-stacked-on-navy.png", 600, 500, 2, f"background:{NAVY};{CENTER}", art("krijo-logo-white", 350)),
    # profile picture: one file for Instagram, Facebook, LinkedIn, TikTok, WhatsApp Business and Google.
    # The logo sits inside the circle crop every platform applies.
    ("social/avatar-1080.png", 1080, 1080, 1, f"background:{NAVY};{CENTER}", art("krijo-logo-white", 540)),
    # covers: text kept in the middle so it survives each platform's crop on phones
    ("social/linkedin-cover-2256x382.png", 1128, 191, 2, f"background:{TINT}", cover(30, 0, 34)),
    ("social/facebook-cover-1640x624.png", 820, 312, 2, f"background:{TINT}", cover(40, 18, 58)),
    ("social/x-header-1500x500.png", 1500, 500, 1, f"background:{TINT}", cover(62, 27, 92)),
]


def post(n: str, tag: str, title: str, grey: str, lines: list[str], foot: str) -> tuple:
    """An Instagram/Facebook launch post, 1080x1350 (4:5, the size Instagram shows largest in the feed)."""
    items = "".join(
        f'<div style="display:flex;gap:18px;align-items:flex-start;padding:22px 0;border-top:1px solid #E6E8EC">'
        f'<span style="flex:none;width:30px;height:30px;border-radius:8px;background:{TINT};color:{BLUE};'
        f'font:700 17px/30px Inter;text-align:center">✓</span>'
        f'<span style="font:500 30px/1.35 Inter;color:{INK}">{t}</span></div>'
        for t in lines
    )
    body = (
        f'<div style="display:flex;flex-direction:column;justify-content:space-between;height:100%;padding:84px 84px 0">'
        f"<div>{art('krijo-logo-navy', 190)}</div>"
        f'<div style="display:flex;flex-direction:column;gap:34px">'
        f'<span style="align-self:flex-start;padding:10px 18px;border-radius:999px;background:{TINT};color:{BLUE};'
        f'font:600 20px Inter;letter-spacing:.05em;text-transform:uppercase">{tag}</span>'
        f'<span style="font:600 84px/1.02 Inter;letter-spacing:-.05em;color:{INK}">{title}<br>'
        f'<span style="color:#878E99">{grey}</span></span>'
        f'<div style="border-bottom:1px solid #E6E8EC">{items}</div></div>'
        f'<div style="margin:0 -84px;height:150px;padding:0 84px;background:{NAVY};display:flex;align-items:center">'
        f'<span style="font:600 32px Inter;color:#fff">{foot}</span></div></div>'
    )
    return (f"social/post-{n}.png", 1080, 1350, 1, "background:#fff", body)


IMAGES += [
    post(
        "1-hapja", "Studio e re", "Krijo Studio", "është hapur.",
        ["Uebsajte, brende dhe asistentë AI", "Për bizneset në Kosovë, Shqipëri dhe Maqedoni", "Çmim fiks dhe afat i shkruar"],
        "krijo.studio",
    ),
    post(
        "2-auditim", "Falas", "Auditim falas", "i uebsajtit tuaj.",
        ["Shpejtësia në telefon", "Si dukeni në Google", "Ku humbni klientë, me shkrim"],
        "Kërkojeni në krijo.studio",
    ),
    post(
        "3-cmimet", "Çmimet", "Nga €290.", "Pa TVSH.",
        ["Start €290 · Biznes €490 · Dyqan €790", "50% në fillim, 50% para lansimit", "Gati për 7 deri 21 ditë"],
        "krijo.studio/cmimet",
    ),
    # posts 4 to 12: the rest of the first 12 topics in docs/business/social-kit.md
    post(
        "4-chat", "Vetëm chat", "Pa takime.", "Pa thirrje.",
        ["Shkruani në WhatsApp, Viber ose email", "Pyetësor me shkrim në vend të takimit", "Çdo vendim mbetet me shkrim"],
        "krijo.studio/kontakt",
    ),
    post(
        "5-cmim-fiks", "Çmim fiks", "Çmimi dhe afati,", "me shkrim.",
        ["Ofertë me çmim fiks, pa TVSH", "Afati në ditë, në marrëveshje", "Çka përfshihet, rresht për rresht"],
        "krijo.studio/cmimet",
    ),
    post(
        "6-koncept", "Koncept", "Restorant Liqeni.", "Një koncept.",
        ["Menu në 3 gjuhë", "Rezervim tavoline online", "Porosi për marrje"],
        "Emër i shpikur · krijo.studio/punet",
    ),
    post(
        "7-ai", "Asistent AI", "Përgjigjet ditë", "e natë.",
        ["Mëson çmimet dhe orarin tuaj", "Në faqe, WhatsApp dhe Instagram", "Ia kalon bisedën stafit kur duhet"],
        "Nga €190 · krijo.studio/ai",
    ),
    post(
        "8-pagesa", "Pagesa", "50% në fillim.", "50% para lansimit.",
        ["Marrëveshje me shkrim para punës", "Pagesë me transfer bankar", "Çmimet pa TVSH, të shkruara qartë"],
        "krijo.studio/cmimet",
    ),
    post(
        "9-lista", "Lista", "Çka i duhet", "një uebsajti biznesi.",
        ["Hapet shpejt në telefon", "Numri dhe adresa me një prekje", "Del në Google Maps"],
        "krijo.studio/blog",
    ),
    post(
        "10-google", "Google", "Profili në Google", "është vitrina e parë.",
        ["Orari, fotot dhe numri të sakta", "Përgjigje për çdo recension", "Lidhja për faqen tuaj"],
        "Nga €80 · krijo.studio/sherbimet",
    ),
    post(
        "11-kartela", "E-shop", "Pagesë me kartelë", "ose në dorë.",
        ["Katalog i qartë me produkte", "Dërgesa në Kosovë, Shqipëri, Maqedoni", "Porositë dhe stoku në një panel"],
        "Dyqan €790 · krijo.studio/cmimet",
    ),
    post(
        "12-pyetesori", "Pyetësori", "Në vend të takimit,", "një pyetësor.",
        ["E plotësoni kur keni kohë", "Na tregoni çka bëni dhe për kë", "Ne kthejmë ofertë me shkrim"],
        "krijo.studio/kontakt",
    ),
]


def main() -> None:
    (OUT / "logo").mkdir(parents=True, exist_ok=True)
    (OUT / "social").mkdir(parents=True, exist_ok=True)
    (OUT / "logo/krijo-mark.svg").write_text(master("krijo-icon"), encoding="utf-8")
    (OUT / "logo/krijo-mark-white.svg").write_text(master("krijo-icon-white"), encoding="utf-8")
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome")
        for name, w, h, scale, style, body in IMAGES:
            pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=scale)
            pg.set_content(PAGE.format(w=w, h=h, style=style, body=body), wait_until="networkidle")
            pg.evaluate("document.fonts.ready")
            pg.locator("#c").screenshot(path=str(OUT / name), omit_background=True)
            pg.close()
            print("wrote", name)
        b.close()


if __name__ == "__main__":
    main()
