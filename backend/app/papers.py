"""DASH-023: the text of each client paper, from docs/business/papers, filled with what the job already knows.

papers_text.py is built from the documents (`python -m app.papers`), so the deployed backend doesn't need the docs
folder; a test keeps the two the same. Only the text under "### Teksti" goes to a client. Notes for the studio
("**Shënim në admin**", "**Shënim i brendshëm**") are left out, and so are the questions for the lawyer.
Filling is careful: the greeting name, the job reference, and the services on an enquiry. Every other bracket stays
for the owner to fill in, and the reply lists them. Nothing is sent from here.
"""

import pprint
import re
import sys
from pathlib import Path

DATA = Path(__file__).with_name("papers_text.py")
FOLDER = Path(__file__).resolve().parents[2] / "docs" / "business" / "papers"
PARTS = ("01-para-fillimit.md", "02-gjate-punes.md", "03-ne-fund.md")
ENGLISH = "anglisht.md"

ROW = re.compile(r"^\| `(\w+)` \| ([^|]+?) \|", re.M)
HEADING = re.compile(r"^\*\*[^*]+\*\*$")
BOLD = re.compile(r"\*\*(.+?)\*\*")
BRACKET = re.compile(r"\[[^\]\s][^\]]*\]")  # a gap to fill; "[ ]" is an empty tick box and stays
GREETING = re.compile(r"^(Përshëndetje|Hello) \[(emri|name)\]", re.M)
REF = {"sq": "[referenca]", "en": "[reference]"}
SERVICE = {"sq": "[shërbimi]", "en": "[service]"}
AND = {"sq": " dhe ", "en": " and "}


def clean(lines: list[str]) -> str:
    """The client's copy: without studio notes, quote lines or bold marks."""
    paras = [p.strip() for p in "\n".join(l for l in lines if not l.startswith(">")).split("\n\n") if p.strip()]
    out, studio = [], False
    for p in paras:
        if p.startswith("**Shënim"):
            studio = True
        elif HEADING.match(p):
            studio = False
        if not studio:
            out.append(BOLD.sub(r"\1", p))
    return "\n\n".join(out)


def sections(md: str) -> dict[str, list[str]]:
    found: dict[str, list[str]] = {}
    lines: list[str] | None = None
    for line in md.splitlines():
        if line.startswith("## "):
            lines = found.setdefault(line[3:].strip(), [])
        elif lines is not None:
            lines.append(line)
    return found


def build(folder: Path = FOLDER) -> dict:
    """{key: {"title", "sq", "draft", "en"?}} for every paper in the README table."""
    titles = {t.strip(): k for k, t in ROW.findall((folder / "README.md").read_text("utf-8"))}
    out: dict[str, dict] = {}
    for name in PARTS:
        for title, lines in sections((folder / name).read_text("utf-8")).items():
            key = titles.get(title)
            if key is None:
                continue
            body: list[str] = []
            taking = False
            for line in lines:
                if line.startswith("### "):
                    taking = line.strip() == "### Teksti"
                elif taking:
                    body.append(line)
            out[key] = {"title": title, "sq": clean(body), "draft": any(l.startswith("> DRAFT") for l in lines)}
    for head, lines in sections((folder / ENGLISH).read_text("utf-8")).items():
        key = head.split(" · ")[0].strip()
        if key in out:
            out[key]["en"] = clean(lines)
    return {k: out[k] for k in titles.values() if k in out}


def texts() -> dict:
    from .papers_text import TEXTS

    return TEXTS


def fill(kind: str, lang: str, *, ref: str, contact: str = "", services: list[str] = ()) -> dict:
    """The paper's text with the safe gaps filled, and the gaps that are left."""
    paper = texts()[kind]
    text = paper[lang]
    first = contact.split()[0] if contact.strip() else ""
    if first:
        text = GREETING.sub(lambda m: f"{m.group(1)} {first}", text)
    text = text.replace(REF[lang], ref)
    if kind == "enquiry" and services:
        text = text.replace(SERVICE[lang], AND[lang].join(services))
    left = list(dict.fromkeys(BRACKET.findall(text)))
    return {"text": text, "lang": lang, "left": left, "draft": paper["draft"]}


def render(data: dict) -> str:
    head = '"""Built from docs/business/papers by `python -m app.papers`. Do not edit by hand."""\n\n'
    return head + "TEXTS = " + pprint.pformat(data, width=120, sort_dicts=False) + "\n"


if __name__ == "__main__":  # python -m app.papers: rebuild papers_text.py from the papers folder
    DATA.write_text(render(build()), "utf-8", newline="\n")
    print(f"wrote {DATA.name}", file=sys.stderr)
