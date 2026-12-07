from datetime import datetime

from annotated_types import Timezone
from sqlalchemy import DateTime, Index, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base

class OIDCTransaction(Base):
    __tablename__ = "oidc_transactions"

    id: Mapped[int] = mapped_column(primary_key=True)

    # SHA-256 hash of the OAuth state parameter
    state_hash: Mapped[str] = mapped_column(
        String(64),
        unique=True,
        nullable=False,
    )

    # Hash of a random browser-binding cookie
    browser_binding_hash: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
    )

    # Temporary OIDC values; never sent to the browser
    nonce: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    code_verifier: Mapped[str] = mapped_column(
        String(128),
        nullable=False,
    )

    redirect_uri: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    flow: Mapped[str] = mapped_column(
        String(16),
        nullable=False,
        default="login",
        server_default="login",
    )

    expires_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    __table_args__ = (
        Index("ix_oidc_transactions_expires_at", expires_at),
    )