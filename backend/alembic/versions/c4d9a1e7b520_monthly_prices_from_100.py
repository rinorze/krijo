"""project templates: monthly prices from 100 (30 Nov 2026)

Only templates still at their old seed price change, so a price the owner edited stays.

Revision ID: c4d9a1e7b520
Revises: efa82480eea0
Create Date: 2026-11-30 15:00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "c4d9a1e7b520"
down_revision: Union[str, Sequence[str], None] = "efa82480eea0"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

# name: (old monthly, new monthly); the new values match app/seed_data.py.
PRICES = {
    "Website · Biznes": (35, 100),
    "Chatbot · Restaurant": (49, 150),
    "Chatbot · Booking": (49, 150),
}

SQL = sa.text("UPDATE project_templates SET monthly_eur = :new WHERE name = :name AND monthly_eur = :old")


def upgrade() -> None:
    for name, (old, new) in PRICES.items():
        op.get_bind().execute(SQL, {"name": name, "old": old, "new": new})


def downgrade() -> None:
    for name, (old, new) in PRICES.items():
        op.get_bind().execute(SQL, {"name": name, "old": new, "new": old})
