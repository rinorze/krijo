"""site chat: inbox fields on chat_conversations

Revision ID: a7c3d2e91b40
Revises: cc10c22f8368
Create Date: 2026-11-25 12:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "a7c3d2e91b40"
down_revision: Union[str, Sequence[str], None] = "cc10c22f8368"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

TABLE = "chat_conversations"


def upgrade() -> None:
    add = lambda col: op.add_column(TABLE, col)  # noqa: E731
    add(sa.Column("channel", sa.String(length=10), nullable=False, server_default="demo"))
    add(sa.Column("status", sa.String(length=10), nullable=False, server_default="open"))
    add(sa.Column("needs_human", sa.Boolean(), nullable=False, server_default=sa.false()))
    add(sa.Column("ai_paused", sa.Boolean(), nullable=False, server_default=sa.false()))
    add(sa.Column("ai_replies", sa.Integer(), nullable=False, server_default="0"))
    add(sa.Column("owner_unread", sa.Boolean(), nullable=False, server_default=sa.false()))
    add(sa.Column("last_seen_at", sa.DateTime(timezone=True), nullable=True))
    add(sa.Column("owner_emailed_at", sa.DateTime(timezone=True), nullable=True))
    add(sa.Column("visitor_emailed_at", sa.DateTime(timezone=True), nullable=True))
    add(sa.Column("page", sa.String(length=200), nullable=False, server_default=""))
    add(sa.Column("contact_name", sa.String(length=120), nullable=False, server_default=""))
    add(sa.Column("contact_email", sa.String(length=254), nullable=False, server_default=""))
    add(sa.Column("contact_phone", sa.String(length=40), nullable=False, server_default=""))
    add(sa.Column("lead_id", sa.Integer(), nullable=True))
    op.create_foreign_key("fk_chat_conversations_lead_id", TABLE, "leads", ["lead_id"], ["id"], ondelete="SET NULL")


def downgrade() -> None:
    op.drop_constraint("fk_chat_conversations_lead_id", TABLE, type_="foreignkey")
    for c in ("lead_id", "contact_phone", "contact_email", "contact_name", "page", "visitor_emailed_at", "owner_emailed_at",
              "last_seen_at", "owner_unread", "ai_replies", "ai_paused", "needs_human", "status", "channel"):
        op.drop_column(TABLE, c)
