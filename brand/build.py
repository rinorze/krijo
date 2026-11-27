"""Builds the Krijo Studio brand pack: logo files and social images.

Run from the repo root:  python brand/build.py
Needs Python Playwright with Chrome installed. Every PNG is drawn from the HTML in this file with Inter, so
editing a line of text here and re-running regenerates the image.

The files land in frontend/public/brand/, so the site serves them: the admin "Brand kit" page shows and
downloads them, and the email signature loads its logo from krijo.studio/brand/logo/krijo-mark-96.png.
"""

from pathlib import Path

from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parent.parent / "frontend" / "public" / "brand"
NAVY, INK, BLUE, TINT, MUTED = "#0B2A5C", "#111318", "#2458B3", "#EDF2FF", "#6E7580"


def mark(size: int, bg: str = NAVY, fg: str = "#FFFFFF") -> str:
    """The Krijo mark: a rounded square with two linked circles (same geometry as src/app/icon.svg)."""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 32 32">'
        f'<rect width="32" height="32" rx="8" fill="{bg}"/>'
        f'<circle cx="11" cy="16" r="4.4" fill="{fg}"/><circle cx="21" cy="16" r="4.4" fill="{fg}"/>'
        f'<rect x="11" y="14.7" width="10" height="2.6" fill="{fg}"/></svg>'
    )


def lockup(h: int, ink: str = INK, bg: str = NAVY, fg: str = "#FFFFFF") -> str:
    """Mark plus "Krijo Studio" wordmark, as it appears in the site nav."""
    return (
        f'<div style="display:flex;align-items:center;gap:{h * 0.42:.0f}px">{mark(h, bg, fg)}'
        f'<span style="font:600 {h * 0.78:.0f}px/1 Inter;letter-spacing:-.035em;color:{ink}">Krijo Studio</span></div>'
    )


PAGE = """<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=block">
<style>*{{box-sizing:border-box;margin:0}}html,body{{background:transparent}}
body{{font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased}}
#c{{width:{w}px;height:{h}px;{style}}}</style></head><body><div id="c">{body}</div></body></html>"""

CENTER = "display:flex;align-items:center;justify-content:center"

# name, width, height, scale, container style, inner HTML
IMAGES = [
    # logo files
    ("logo/krijo-mark-512.png", 512, 512, 1, "", mark(512)),
    ("logo/krijo-mark-1024.png", 1024, 1024, 1, "", mark(1024)),
    ("logo/krijo-mark-white-512.png", 512, 512, 1, "", mark(512, "#FFFFFF", NAVY)),
    ("logo/krijo-mark-96.png", 48, 48, 2, "", mark(48)),  # email signature, shown at 48px
    ("logo/krijo-logo-on-white.png", 720, 200, 2, f"background:#fff;{CENTER}", lockup(72)),
    ("logo/krijo-logo-on-navy.png", 720, 200, 2, f"background:{NAVY};{CENTER}", lockup(72, "#FFFFFF", "#FFFFFF", NAVY)),
    ("logo/krijo-logo-transparent.png", 720, 200, 2, CENTER, lockup(72)),
    # profile picture: one file for Instagram, Facebook, LinkedIn, TikTok, WhatsApp Business and Google.
    # The mark sits inside the circle crop every platform applies.
    ("social/avatar-1080.png", 1080, 1080, 1, f"background:{NAVY};{CENTER}", mark(1000, NAVY, "#FFFFFF")),
    # covers: text kept in the middle so it survives each platform's crop on phones
    (
        "social/linkedin-cover-2256x382.png", 1128, 191, 2,
        f"background:#fff;border-bottom:1px solid #E6E8EC;{CENTER};gap:28px",
        f'<span style="font:600 30px/1.1 Inter;letter-spacing:-.035em;color:{INK}">Uebsajte që sjellin klientë'
        f'<span style="color:#878E99">, jo vetëm vizita.</span></span>',
    ),
    (
        "social/facebook-cover-1640x624.png", 820, 312, 2,
        f"background:#fff;{CENTER};flex-direction:column;gap:14px;text-align:center",
        f'<span style="font:600 40px/1.05 Inter;letter-spacing:-.045em;color:{INK}">Uebsajte që sjellin klientë,<br>'
        f'<span style="color:#878E99">jo vetëm vizita.</span></span>'
        f'<span style="font:500 15px Inter;color:{MUTED}">Uebsajte · Brende · Asistentë AI · krijo.studio</span>',
    ),
    (
        "social/x-header-1500x500.png", 1500, 500, 1,
        f"background:#fff;{CENTER};flex-direction:column;gap:18px;text-align:center",
        f'<span style="font:600 64px/1.05 Inter;letter-spacing:-.045em;color:{INK}">Uebsajte që sjellin klientë,<br>'
        f'<span style="color:#878E99">jo vetëm vizita.</span></span>'
        f'<span style="font:500 22px Inter;color:{MUTED}">Kosovë · Shqipëri · Maqedoni e Veriut</span>',
    ),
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
        f'<div style="display:flex;flex-direction:column;justify-content:space-between;height:100%;padding:88px 84px">'
        f"<div>{lockup(52)}</div>"
        f'<div style="display:flex;flex-direction:column;gap:34px">'
        f'<span style="align-self:flex-start;padding:10px 18px;border-radius:999px;background:{TINT};color:{BLUE};'
        f'font:600 20px Inter;letter-spacing:.05em;text-transform:uppercase">{tag}</span>'
        f'<span style="font:600 84px/1.02 Inter;letter-spacing:-.05em;color:{INK}">{title}<br>'
        f'<span style="color:#878E99">{grey}</span></span>'
        f'<div style="border-bottom:1px solid #E6E8EC">{items}</div></div>'
        f'<span style="font:600 28px Inter;color:{NAVY}">{foot}</span></div>'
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
    # plain SVG logo files: drop only the <svg> size (count=1), the rect keeps its own width and height
    (OUT / "logo/krijo-mark.svg").write_text(mark(32).replace('width="32" height="32" ', "", 1), encoding="utf-8")
    (OUT / "logo/krijo-mark-white.svg").write_text(mark(32, "#FFFFFF", NAVY).replace('width="32" height="32" ', "", 1), encoding="utf-8")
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
