"""add flow to oidc transactions

Revision ID: 2a7f1c9d4e63
Revises: 5342a24da740
Create Date: 2026-12-06 17:58:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "2a7f1c9d4e63"
down_revision: Union[str, Sequence[str], None] = "5342a24da740"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "oidc_transactions",
        sa.Column(
            "flow",
            sa.String(length=16),
            server_default="login",
            nullable=False,
        ),
    )


def downgrade() -> None:
    op.drop_column("oidc_transactions", "flow")
