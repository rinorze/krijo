"""next step on leads and projects (4 Dec 2026, DASH-024)

Adds next_action (text, default empty) and next_action_on (date, empty) to leads and projects.
Existing rows are not changed.

Revision ID: f3a9c6d21b84
Revises: e5b2c8d14f37
Create Date: 2026-12-04 15:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "f3a9c6d21b84"
down_revision: Union[str, Sequence[str], None] = "e5b2c8d14f37"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    for table in ("leads", "projects"):
        op.add_column(table, sa.Column("next_action", sa.String(length=200), server_default="", nullable=False))
        op.add_column(table, sa.Column("next_action_on", sa.Date(), nullable=True))


def downgrade() -> None:
    for table in ("projects", "leads"):
        op.drop_column(table, "next_action_on")
        op.drop_column(table, "next_action")
