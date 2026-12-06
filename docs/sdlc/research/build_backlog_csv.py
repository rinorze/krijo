"""Builds docs/sdlc/backlog.csv from the ID tables in the SDLC docs.

Run: python docs/sdlc/research/build_backlog_csv.py > docs/sdlc/backlog.csv
Later docs override earlier ones for the same ID (05-PRD wins over 01-audit).
"""
import csv
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ["01-audit-report.md", "02-reference-analysis.md", "04-strategy.md", "05-PRD.md",
        "05a-sales-paperwork-pack.md", "05b-lead-gen-playbook.md", "05c-social-system.md",
        "06-design-spec.md", "07-architecture.md", "09-test-report.md"]
ROW = re.compile(r"^\|\s*\**((?:WEB|PERF|A11Y|SEO|DASH|SEC|SOC|DOC|LEAD|GROW|OFF|OPS|STR|TEST|DES|ARC)-\d{3})\**\s*\|(.*)$")
PRI = re.compile(r"\bP([0-3])\b")
AREA = {"WEB": "Website", "PERF": "Website", "A11Y": "Website", "SEO": "Website", "DASH": "Dashboard",
        "SEC": "Security", "SOC": "Social", "DOC": "Sales papers", "LEAD": "Lead generation",
        "GROW": "Growth", "OFF": "Offer", "OPS": "Operations", "STR": "Strategy", "TEST": "Testing",
        "DES": "Design", "ARC": "Architecture"}
R0 = {"WEB-031", "PERF-002", "WEB-032", "A11Y-001", "DASH-001", "DASH-004", "DASH-007", "WEB-008", "SEO-001", "WEB-030"}
R1 = {"WEB-001", "WEB-002", "WEB-020", "WEB-023", "WEB-024", "WEB-025", "WEB-026", "WEB-028", "SOC-001", "SOC-002",
      "DOC-003", "DOC-005", "SEC-010", "SEC-006", "SEC-003", "DASH-011", "LEAD-001", "LEAD-030", "SEO-004",
      "STR-001", "STR-002", "STR-003", "STR-004", "STR-005", "STR-006", "WEB-040", "DASH-009", "DASH-028",
      "DASH-010", "DASH-029", "SOC-003", "SOC-004", "SOC-005", "SOC-012", "TEST-010"}
R2 = {"DASH-020", "DASH-003", "DASH-021", "DASH-002", "DASH-022", "DASH-023", "DASH-024", "DASH-025", "DASH-006",
      "LEAD-002", "LEAD-004", "LEAD-010", "DOC-002", "DOC-004", "DOC-006", "SOC-010", "SOC-011", "GROW-002",
      "OFF-001", "OPS-002", "SEC-001", "SEC-002", "SEC-004", "SEC-005", "SEC-009", "PERF-001", "WEB-033",
      "WEB-003", "WEB-004"}
OWNER = {"WEB-001", "WEB-002", "WEB-012", "WEB-009", "WEB-020", "WEB-027", "WEB-028", "DASH-001", "DASH-010",
         "DASH-029", "SOC-001", "SOC-002", "SEC-009", "STR-001", "STR-002", "STR-003", "STR-004", "STR-005",
         "STR-006", "OFF-006", "LEAD-003", "LEAD-020", "DOC-005"}
LOCKED = {"LEAD-020"}


def clean(s):
    return re.sub(r"\s+", " ", re.sub(r"[*`]", "", s)).strip()


items = {}
for name in DOCS:
    p = ROOT / name
    if not p.exists():
        continue
    for line in p.read_text(encoding="utf-8").splitlines():
        m = ROW.match(line)
        if not m:
            continue
        iid, rest = m.group(1), m.group(2)
        cells = [clean(c) for c in rest.split("|")]
        title = cells[0] if cells else ""
        acc = cells[1] if len(cells) > 2 else ""
        pri = PRI.search(rest)
        hml = re.findall(r"\|\s*\**(H|M|L)\**\s*(?=\|)", "|" + rest)
        ie = re.search(r"\b([HML])/([HML])\b", rest)
        impact = ie.group(1) if ie else (hml[0] if hml else "")
        effort = ie.group(2) if ie else (hml[1] if len(hml) > 1 else "")
        old = items.get(iid, {})
        items[iid] = {
            "title": title or old.get("title", ""),
            "acc": acc if name == "05-PRD.md" else old.get("acc", acc),
            "pri": f"P{pri.group(1)}" if pri else old.get("pri", ""),
            "impact": impact or old.get("impact", ""),
            "effort": effort or old.get("effort", ""),
            "src": (old.get("src", "") + "; " if old.get("src") else "") + name,
        }

w = csv.writer(sys.stdout, quoting=csv.QUOTE_ALL, lineterminator="\n")
w.writerow(["ID", "Area", "Title", "Acceptance_or_evidence", "Impact", "Effort", "Priority", "Release",
            "Needs_owner_yes", "Status", "Source_docs"])
order = lambda k: (k.split("-")[0], int(k.split("-")[1]))
for iid in sorted(items, key=order):
    it = items[iid]
    pri = it["pri"] or "P2"
    rel = ("R0" if iid in R0 else "R1" if iid in R1 else "R2" if iid in R2
           else {"P0": "R1", "P1": "R2"}.get(pri, "R3"))
    status = "locked (lawyer)" if iid in LOCKED else "open"
    w.writerow([iid, AREA[iid.split("-")[0]], it["title"], it["acc"], it["impact"], it["effort"], pri, rel,
                "yes" if iid in OWNER else "no", status, it["src"]])
print(len(items), "items", file=sys.stderr)
