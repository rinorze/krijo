"""do-not-contact list, outreach flag and stop date on leads (4 Dec 2026, DASH-022)

Adds two columns to leads (outreach, default false; stopped_at, empty) and one new table, do_not_contact.
Existing rows are not changed: every current lead counts as "they wrote first".

Revision ID: e5b2c8d14f37
Revises: d41f7a90c6e5
Create Date: 2026-12-04 12:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "e5b2c8d14f37"
down_revision: Union[str, Sequence[str], None] = "d41f7a90c6e5"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("leads", sa.Column("outreach", sa.Boolean(), server_default=sa.text("false"), nullable=False))
    op.add_column("leads", sa.Column("stopped_at", sa.DateTime(timezone=True), nullable=True))
    op.create_table(
        "do_not_contact",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("business", sa.String(length=160), nullable=False),
        sa.Column("key", sa.String(length=160), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("key"),
    )


def downgrade() -> None:
    op.drop_table("do_not_contact")
    op.drop_column("leads", "stopped_at")
    op.drop_column("leads", "outreach")
