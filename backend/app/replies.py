"""DASH-025: the saved replies A to E from docs/business/emails-sq.md, editable in the admin.

replies_sq.py is built from the document (`python -m app.replies`), so the deployed backend doesn't need the docs
folder; a test keeps the two the same. The owner's edits are stored in the settings table under "replies" as
{id: text}. Set F (cold messages to businesses found on Google Maps) stays locked until a lawyer confirms it is allowed.
"""

import copy
import pprint
import re
import sys
from pathlib import Path

from sqlalchemy.orm import Session

from .models import Setting

DATA = Path(__file__).with_name("replies_sq.py")
SOURCE = Path(__file__).resolve().parents[2] / "docs" / "business" / "emails-sq.md"
GROUPS = "ABCDE"
LOCKED_NOTE = "Locked: cold messages to businesses found on Google Maps wait until a lawyer in Kosovo confirms they are allowed (Law 04/L-109, art. 92)."
SETTING = "replies"

# The site promises "në ditë pune" only. A saved reply names no time limit for our answer: a number of hours or days
# after "brenda", or a [DITA]/[ORA] gap to fill in. A date like "përfundon më [data]" (D8) is fine.
TIMING = re.compile(
    r"\[(dit\w*|or[aë]\w*|koh\w*|days?|hours?)\]"
    r"|(brenda|within)\s+(\[[^\]]*\]|(\d+|një|dy|tri)\s*(or[eë]\w*|minut\w*|dit\w*|hours?|days?))",
    re.I,
)


def parse(md: str) -> dict:
    """{"groups": [{"key", "title", "items": [{"id", "title", "when", "subject", "text", "after"}]}], "locked": {...}}"""
    groups: list[dict] = []
    locked = None
    item = None
    quote: list[str] = []

    def close():
        nonlocal item, quote
        if item is not None:
            item["text"] = "\n".join(quote).strip()
            groups[-1]["items"].append(item)
        item, quote = None, []

    for line in md.replace("\r\n", "\n").split("\n"):
        if m := re.match(r"## ([A-Z])\. (.+)", line):
            close()
            if m.group(1) in GROUPS:
                groups.append({"key": m.group(1), "title": m.group(2).strip(), "items": []})
            elif m.group(1) == "F":
                locked = {"key": "F", "title": m.group(2).strip(), "note": LOCKED_NOTE}
            continue
        if m := re.match(r"### ([A-E]\d+)\. (.+)", line):
            close()
            item = {"id": m.group(1), "title": m.group(2).strip(), "when": "", "subject": "", "after": ""}
            continue
        if re.match(r"### [F-Z]", line):
            close()
            continue
        if item is None:
            continue
        if line.startswith("Kur përdoret:"):
            item["when"] = line.split(":", 1)[1].strip()
        elif line.startswith("Subjekti:"):
            item["subject"] = line.split(":", 1)[1].strip()
        elif line.startswith("Pas përgjigjes:"):
            item["after"] = line.split(":", 1)[1].strip()
        elif line.startswith(">"):
            quote.append(line[1:].strip())
    close()
    return {"groups": groups, "locked": locked}


def defaults() -> dict:
    from .replies_sq import LIBRARY

    return copy.deepcopy(LIBRARY)


def by_id() -> dict[str, dict]:
    return {i["id"]: i for g in defaults()["groups"] for i in g["items"]}


def edits(db: Session) -> dict[str, str]:
    row = db.get(Setting, SETTING)
    return dict(row.value) if row and isinstance(row.value, dict) else {}


def save_edits(db: Session, value: dict[str, str]) -> None:
    row = db.get(Setting, SETTING)
    if row:
        row.value = value
    else:
        db.add(Setting(key=SETTING, value=value))


def library(db: Session) -> dict:
    ed = edits(db)
    data = defaults()
    for g in data["groups"]:
        for i in g["items"]:
            i["default_text"] = i["text"]
            i["edited"] = i["id"] in ed
            i["text"] = ed.get(i["id"], i["text"])
    return data


def render(lib: dict) -> str:
    head = '"""Built from docs/business/emails-sq.md by `python -m app.replies`. Do not edit by hand."""\n\n'
    return head + "LIBRARY = " + pprint.pformat(lib, width=120, sort_dicts=False) + "\n"


if __name__ == "__main__":  # python -m app.replies: rebuild replies_sq.py from emails-sq.md
    DATA.write_text(render(parse(SOURCE.read_text("utf-8"))), "utf-8", newline="\n")
    print(f"wrote {DATA.name}", file=sys.stderr)
