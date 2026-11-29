"""Exports the logo kit from the masters into brand/kit/: logo files, icons, email logo, guide and site preview.

Run:  python brand/logo/build_logo.py && python brand/logo/build_kit.py
Social images come from:  python brand/build.py brand/kit/site-and-social
"""

import base64
import io
import shutil
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
SVG = HERE / "svg"
KIT = HERE.parent / "kit"
NAVY, INK, BLUE, TINT = "#0B2A5C", "#111318", "#2458B3", "#EDF2FF"
FONT = (
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=block">'
)


def art(name, style="display:block;width:100%;height:auto"):
    return (SVG / f"{name}.svg").read_text(encoding="utf-8").replace("<svg ", f'<svg style="{style}" ', 1)


def ratio(name):
    text = (SVG / f"{name}.svg").read_text(encoding="utf-8")
    w, h = text.split('viewBox="0 0 ')[1].split('"')[0].split()
    return float(w) / float(h)


def png(browser, name, width, height=None):
    height = height or round(width / ratio(name))
    pg = browser.new_page(viewport={"width": width, "height": height})
    pg.set_content(
        "<style>html,body{margin:0;background:transparent}</style>"
        + art(name, f"display:block;width:{width}px;height:{height}px")
    )
    data = pg.screenshot(omit_background=True)
    pg.close()
    return data


def logos(browser):
    out = KIT / "logo"
    for f in sorted(SVG.glob("krijo-*.svg")):
        (out / "svg").mkdir(parents=True, exist_ok=True)
        (out / "png").mkdir(exist_ok=True)
        shutil.copy(f, out / "svg" / f.name)
        width = 1024 if "icon" in f.stem or "mark" in f.stem else 2000
        (out / "png" / f"{f.stem}.png").write_bytes(png(browser, f.stem, width))
    (out / "pdf").mkdir(exist_ok=True)
    for name in ("krijo-logo-navy", "krijo-logo-black", "krijo-logo-horizontal-navy", "krijo-logo-horizontal-black", "krijo-mark-navy"):
        w = 600
        h = round(w / ratio(name)) + 1
        pg = browser.new_page()
        pg.set_content(f"<style>@page{{size:{w}px {h}px;margin:0}}html,body{{margin:0}}</style>" + art(name, f"display:block;width:{w}px"))
        pg.pdf(path=str(out / "pdf" / f"{name}.pdf"), width=f"{w}px", height=f"{h}px", print_background=True)
        pg.close()


def icons(browser):
    out = KIT / "icons"
    out.mkdir(parents=True, exist_ok=True)
    shutil.copy(SVG / "favicon.svg", out / "icon.svg")
    frames = []
    for s in (16, 32, 48):
        data = png(browser, "favicon", s, s)
        (out / f"favicon-{s}.png").write_bytes(data)
        frames.append(Image.open(io.BytesIO(data)).convert("RGBA"))
    frames[-1].save(out / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)], append_images=frames[:-1])
    for file, name, s in (
        ("apple-touch-icon.png", "krijo-icon-square", 180),
        ("icon-192.png", "krijo-icon", 192),
        ("icon-512.png", "krijo-icon", 512),
        ("maskable-512.png", "krijo-icon-maskable", 512),
    ):
        (out / file).write_bytes(png(browser, name, s, s))


def badge(browser):
    """The white shape Android shows in the status bar for admin notifications."""
    pg = browser.new_page(viewport={"width": 96, "height": 96})
    pg.set_content(
        "<style>html,body{margin:0;background:transparent;height:100%}body{display:grid;place-items:center}</style>"
        + art("krijo-mark-white", "display:block;height:80px;width:auto")
    )
    pg.screenshot(path=str(KIT / "icons" / "badge-96.png"), omit_background=True)
    pg.close()


def email(browser):
    out = KIT / "email"
    out.mkdir(parents=True, exist_ok=True)
    # shown at half size (96 px wide and 48 px square) so they stay sharp on phones
    (out / "krijo-signature-logo.png").write_bytes(png(browser, "krijo-logo-small-navy", 192))
    (out / "krijo-mark-96.png").write_bytes(png(browser, "krijo-icon", 96, 96))


def guide(browser):
    def swatch(name, code, rgb, use, fg="#fff"):
        border = "border:1px solid #D5DAE3;" if code == "#FFFFFF" else ""
        return (
            f'<div style="background:{code};color:{fg};{border}padding:18px;height:170px;display:flex;flex-direction:column">'
            f"<b>{name}</b><span>{code}</span><span>RGB {rgb}</span><span style='margin-top:auto'>{use}</span></div>"
        )

    stack = "display:block;width:100%;height:auto"
    body = f"""<!doctype html><meta charset="utf-8"><title>Krijo Studio logo guide</title>{FONT}<style>
@page{{size:1240px 1754px;margin:0}}*{{box-sizing:border-box;margin:0}}
body{{width:1240px;height:1754px;font:400 17px/1.5 Inter,sans-serif;color:{INK};background:#fff;-webkit-print-color-adjust:exact}}
.p{{padding:56px 72px 0}}h1{{font:600 40px/1.1 Inter;letter-spacing:-.04em;color:{NAVY}}}
h2{{font:600 20px/1.2 Inter;letter-spacing:-.02em;color:{NAVY};margin:44px 0 14px}}
.r{{display:grid;gap:20px}}.b{{display:flex;align-items:center;justify-content:center}}
small{{display:block;font-size:14px;color:#5B6472;margin-top:8px}}ul{{padding-left:20px}}li{{margin:3px 0}}
.f{{position:absolute;left:0;top:1664px;width:1240px;height:90px;background:{NAVY};color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 72px;font-weight:600}}
</style><div class="p"><h1>Krijo Studio logo guide</h1>
<p style="margin-top:10px;max-width:800px">Tall KRIJO stands on low, wide STUDIO. Both lines are the same width, and the letters are custom-drawn. The icon makes the same point with a tall K on a low bar.</p>
<h2>Which version to use</h2>
<div class="r" style="grid-template-columns:1.1fr 1.1fr 1.5fr .9fr">
<div><div class="b" style="background:{TINT};height:290px"><div style="width:190px">{art("krijo-logo-navy", stack)}</div></div><small><b>Main logo.</b> Social profiles, posts, print. 120 px / 25 mm wide or more.</small></div>
<div><div class="b" style="background:{TINT};height:290px"><div style="width:84px">{art("krijo-logo-small-navy", stack)}</div></div><small><b>Small logo.</b> 64 to 119 px / 14 to 24 mm wide. It has thinner strokes and wider gaps.</small></div>
<div><div class="b" style="background:{NAVY};height:290px"><div style="width:280px">{art("krijo-logo-horizontal-white", stack)}</div></div><small><b>One-line logo.</b> Website header, invoices and other narrow spaces. 90 px / 22 mm wide or more.</small></div>
<div><div class="b" style="background:{TINT};height:290px;gap:18px"><div style="width:96px">{art("krijo-icon", stack)}</div><div style="width:16px">{art("favicon", stack)}</div></div><small><b>Icon.</b> Browser tab, app icon, and small spots beside the name. Use the favicon file at 48 px or less.</small></div>
</div>
<div class="r" style="grid-template-columns:1fr 1fr;gap:44px"><div><h2>Clear space</h2>
<div class="b" style="background:{TINT};height:340px"><div style="border:1px dashed {BLUE};padding:40px"><div style="width:176px;outline:1px solid #A9BEE6">{art("krijo-logo-navy", stack)}</div></div></div>
<small>Keep a gap on every side equal to the height of STUDIO (or of the bar, for the icon). For the one-line logo, use half its height.</small></div>
<div><h2>Backgrounds</h2><div class="r" style="grid-template-columns:1fr 1fr;gap:12px">
<div class="b" style="height:164px;border:1px solid #D5DAE3"><div style="width:104px">{art("krijo-logo-small-navy", stack)}</div></div>
<div class="b" style="height:164px;background:{NAVY}"><div style="width:104px">{art("krijo-logo-small-white", stack)}</div></div>
<div class="b" style="height:164px;background:{TINT}"><div style="width:104px">{art("krijo-logo-small-ink", stack)}</div></div>
<div class="b" style="height:164px;background:{INK}"><div style="width:104px">{art("krijo-logo-small-white", stack)}</div></div></div>
<small>On dark backgrounds, use the white files. Their strokes are already thinned where needed, so don't recolour a dark file.</small></div></div>
<h2>Colours</h2><div class="r" style="grid-template-columns:repeat(5,1fr);gap:12px;font-size:14px">
{swatch("Navy", NAVY, "11 42 92", "Logo, bar, buttons")}{swatch("Ink", INK, "17 19 24", "Text")}{swatch("Blue", BLUE, "36 88 179", "Links, small accents")}{swatch("Light blue", TINT, "237 242 255", "Backgrounds", INK)}{swatch("White", "#FFFFFF", "255 255 255", "Backgrounds", INK)}</div>
<small>These are screen colours. For print, ask the printer to match navy to a swatch and approve a proof first. Use the black PDF for one-colour printing.</small>
<div class="r" style="grid-template-columns:1fr 1fr;gap:44px"><div><h2>Type and the bar</h2><ul>
<li>Use Inter for all other text: SemiBold for headings, Regular for body text.</li><li>Use one solid navy bar along the bottom of posts and covers.</li><li>Put the web address in it, or leave it empty.</li></ul></div>
<div><h2>Don't</h2><ul><li>Type the name in a font and use it as the logo.</li><li>Stretch, tilt, outline or add shadows to it.</li>
<li>Separate KRIJO from STUDIO, or change their sizes.</li><li>Place it on a busy photo.</li></ul></div></div></div>
<div class="f"><span>krijo.studio</span><span>info@krijo.studio</span></div>"""
    pg = browser.new_page(viewport={"width": 1240, "height": 1754})
    pg.set_content(body, wait_until="networkidle")
    pg.evaluate("document.fonts.ready")
    end = pg.evaluate("document.querySelector('.p').getBoundingClientRect().bottom")
    print(f"guide content ends at {end:.0f} px (the footer bar starts at 1664)")
    pg.screenshot(path=str(KIT / "krijo-logo-guide.png"))
    pg.pdf(path=str(KIT / "krijo-logo-guide.pdf"), width="1240px", height="1754px", print_background=True)
    pg.close()


SWAP = """([logo, icon]) => {
  let n = 0;
  for (const c of document.querySelectorAll('svg circle[cx="11"][cy="16"]')) {
    const old = c.closest('svg');
    const link = old.closest('a[aria-label^="Krijo Studio"]');
    if (link && link.textContent.includes('Krijo Studio')) { link.innerHTML = logo; }
    else {
      const t = document.createElement('template'); t.innerHTML = icon;
      const s = t.content.firstElementChild;
      s.style.cssText = 'display:block;width:' + old.getAttribute('width') + 'px;height:' + old.getAttribute('height') + 'px';
      old.replaceWith(s);
    }
    n++;
  }
  return n;
}"""


def site_preview(browser):
    """Screenshots the live site with the logo swapped in this browser only. Nothing is published."""
    out = KIT / "site-preview"
    out.mkdir(parents=True, exist_ok=True)
    logo = art("krijo-logo-horizontal-navy", "display:block;height:21px;width:auto")
    for name, w, h in (("desktop", 1440, 900), ("phone", 390, 844)):
        pg = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=2)
        pg.goto("https://www.krijo.studio/", wait_until="networkidle")
        print(f"{name}: swapped {pg.evaluate(SWAP, [logo, art('krijo-icon')])} logos in the local preview")
        pg.wait_for_timeout(800)
        pg.screenshot(path=str(out / f"{name}.png"))
        pg.close()


def mockups(browser):
    """One board with the real kit files in use. Run brand/build.py into the kit first: it uses the social images."""
    def img(path, style):
        data = base64.b64encode((KIT / path).read_bytes()).decode()
        return f'<img src="data:image/png;base64,{data}" style="display:block;{style}">'

    social = "site-and-social/social/"
    posts = "".join(img(f"{social}post-{n}.png", "width:100%") for n in ("3-cmimet", "2-auditim", "1-hapja"))
    full = "display:block;width:100%;height:auto"
    card = "width:350px;height:212px;position:absolute;box-shadow:0 14px 34px #0b2a5c33;"
    contact = "info@krijo.studio<br>krijo.studio<br>+383 45 964 715"
    body = f"""<!doctype html><meta charset="utf-8">{FONT}<style>*{{box-sizing:border-box;margin:0}}
body{{width:1800px;padding:48px;background:#fff;font:500 16px/1.5 Inter,sans-serif;color:{INK}}}
.g{{display:grid;grid-template-columns:repeat(6,1fr);gap:24px}}.c{{background:{TINT};overflow:hidden;position:relative;height:520px}}
.b{{display:flex;align-items:center;justify-content:center}}</style><div class="g">
<div class="c b" style="grid-column:span 3;background:{NAVY}"><div style="width:420px">{art("krijo-logo-white", full)}</div></div>
<div class="c" style="grid-column:span 3">
<div style="{card}left:120px;top:70px;background:#fff;padding:26px"><div style="width:170px">{art("krijo-logo-horizontal-navy", full)}</div><div style="position:absolute;left:26px;bottom:22px;font-size:14px">{contact}</div></div>
<div class="b" style="{card}left:370px;top:240px;background:{NAVY}"><div style="width:150px">{art("krijo-logo-white", full)}</div></div></div>
<div class="c" style="grid-column:span 4;padding:40px 40px 0"><div style="background:#DDE4F2;border-radius:12px 12px 0 0;padding:9px 12px 0">
<div style="display:inline-flex;gap:10px;align-items:center;background:#fff;border-radius:9px 9px 0 0;padding:9px 60px 9px 14px;font-size:13px"><span style="width:16px">{art("favicon", full)}</span>Krijo Studio</div></div>{img("site-preview/desktop.png", "width:100%")}</div>
<div class="c b" style="grid-column:span 2">{img("site-preview/phone.png", "width:228px;border:8px solid #111318;border-radius:30px")}</div>
<div class="c" style="grid-column:span 3;height:514px;background:#fff;border:1px solid #DDE2EC"><div style="padding:26px 30px;display:flex;gap:24px;align-items:center">
{img(social + "avatar-1080.png", "width:110px;border-radius:50%")}<div><b style="font-size:20px">krijostudio.ks</b><br><b>Krijo Studio</b><br><span style="font-size:14px;font-weight:400">Jemi një studio e vogël për faqe interneti dhe identitet vizual.<br>Domenin e regjistrojmë në emrin tuaj.</span></div></div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:3px;background:#DDE2EC;border-top:1px solid #DDE2EC">{posts}</div></div>
<div style="grid-column:span 3;display:grid;gap:24px;grid-template-rows:320px 170px"><div class="c" style="height:320px">{img(social + "facebook-cover-1640x624.png", "width:100%")}</div>
<div class="c" style="height:170px;background:#fff;border:1px solid #DDE2EC;display:grid;grid-template-columns:1fr 1.3fr"><div class="b" style="background:{TINT}"><div style="width:112px">{art("krijo-icon", full)}</div></div>
<div style="display:flex;align-items:center;gap:22px;padding:0 28px">{img("email/krijo-signature-logo.png", "width:96px")}<div style="font-size:14px;border-left:1px solid #DDE2EC;padding-left:22px"><b>Krijo Studio</b><br>{contact}</div></div></div></div></div>"""
    pg = browser.new_page(viewport={"width": 1800, "height": 1200})
    pg.set_content(body, wait_until="networkidle")
    pg.evaluate("document.fonts.ready")
    pg.screenshot(path=str(KIT / "krijo-logo-in-use.png"), full_page=True)
    pg.close()


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        for step in (logos, icons, badge, email, guide, site_preview, mockups):
            step(browser)
            print("done:", step.__name__)
        browser.close()


if __name__ == "__main__":
    main()
