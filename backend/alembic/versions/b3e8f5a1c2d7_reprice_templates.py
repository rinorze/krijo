"""project templates: 25 Nov 2026 prices, and chat-only tasks instead of calls

Only templates still at their old seed price change, so a price the owner edited stays.
Tasks named after a call get the written step that replaced them in app/seed_data.py.

Revision ID: b3e8f5a1c2d7
Revises: a7c3d2e91b40
Create Date: 2026-11-25 18:30:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "b3e8f5a1c2d7"
down_revision: Union[str, Sequence[str], None] = "a7c3d2e91b40"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

# name: ((old price, old monthly), (new price, new monthly)); the new values match app/seed_data.py.
PRICES = {
    "Website · Start": ((390, 0), (290, 0)),
    "Website · Biznes": ((790, 49), (490, 35)),
    "Online store": ((1490, 0), (790, 0)),
    "Redesign": ((490, 0), (290, 0)),
    "Brand identity": ((490, 0), (290, 0)),
    "Logo": ((190, 0), (120, 0)),
    "Chatbot · Restaurant": ((590, 79), (390, 49)),
    "Chatbot · Booking": ((590, 79), (390, 49)),
    "Social · Monthly": ((0, 240), (0, 150)),
    "SEO · Google Business": ((120, 0), (80, 0)),
}

SQL = sa.text(
    "UPDATE project_templates SET price_eur = :np, monthly_eur = :nm "
    "WHERE name = :name AND price_eur = :op AND monthly_eur = :om"
)


TASKS = {
    "Kickoff call": "Send onboarding questionnaire",
    "Short training call": "Send video guide for the panel",
    "Handover call": "Send handover notes in writing",
}

TEMPLATES = sa.table("project_templates", sa.column("id", sa.Integer), sa.column("phases", sa.JSON))


def _move(new: bool) -> None:
    conn = op.get_bind()
    for name, (old, nxt) in PRICES.items():
        src, dst = (old, nxt) if new else (nxt, old)
        conn.execute(SQL, {"name": name, "op": src[0], "om": src[1], "np": dst[0], "nm": dst[1]})
    swap = TASKS if new else {v: k for k, v in TASKS.items()}
    for tid, phases in conn.execute(sa.select(TEMPLATES.c.id, TEMPLATES.c.phases)).all():
        fixed = [{**ph, "tasks": [swap.get(x, x) for x in ph.get("tasks", [])]} for ph in phases or []]
        if fixed != phases:
            conn.execute(TEMPLATES.update().where(TEMPLATES.c.id == tid).values(phases=fixed))


def upgrade() -> None:
    _move(True)


def downgrade() -> None:
    _move(False)
