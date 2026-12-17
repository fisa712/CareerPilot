from datetime import datetime
from typing import List

from sqlalchemy import (
    DateTime,
    ForeignKey,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.api.database.base import Base

class UserProfile(Base):
    __tablename__ = "user_profiles"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True,
    )
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
    )
    full_name: Mapped[str] = mapped_column(
        String(255),
        nullable=True,
    )
    email: Mapped[str] = mapped_column(
        String(255),
        nullable=True,
        unique=True,
    )
    phone: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True,
    )

    location: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )

    current_job_title: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )
    linkedin_url: Mapped[str | None] = mapped_column(
        String(2048),
        nullable=True,
    )
    github_url: Mapped[str | None] = mapped_column(
        String(2048),
        nullable=True,
    )
    portfolio_url: Mapped[str | None] = mapped_column(
        String(2048),
        nullable=True,
    )

    professional_summary: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    skills: Mapped[list] = mapped_column(
        JSONB,
        default=list,
        nullable=False,
    )

    education: Mapped[list] = mapped_column(
        JSONB,
        default=list,
        nullable=False,
    )
    # languages: Mapped[list] = mapped_column(
    #     List,
    #     nullable=True,
    # )

    experience: Mapped[list] = mapped_column(
        JSONB,
        default=list,
        nullable=False,
    )

    certifications: Mapped[list] = mapped_column(
        JSONB,
        default=list,
        nullable=False,
    )

    projects: Mapped[list] = mapped_column(
        JSONB,
        default=list,
        nullable=False,
    )

    completion_status: Mapped[str] = mapped_column(
        String(30),
        default="incomplete",
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )

    user = relationship(
        "User",
        back_populates="profile",
    )