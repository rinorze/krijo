"""DASH-031: the Projects screen warns at the same number of projects as the operations playbook (SOP-02)."""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROJECTS = (ROOT / "frontend" / "src" / "admin" / "Projects.tsx").read_text("utf-8")
PLAYBOOK = (ROOT / "docs" / "sdlc" / "11-operations-playbook.md").read_text("utf-8")


def test_warning_limit_matches_the_playbook():
    rule = re.search(r"Capacity check: > (\d+) active projects", PLAYBOOK)
    limit = re.search(r"const MAX_ACTIVE = (\d+);", PROJECTS)
    assert rule and limit
    assert rule.group(1) == limit.group(1)


def test_warning_counts_projects_in_progress_only():
    assert 'const IN_PROGRESS: ProjectStatus[] = ["active", "client_review"];' in PROJECTS
    assert "inProgress > MAX_ACTIVE" in PROJECTS
