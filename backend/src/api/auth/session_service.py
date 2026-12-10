import hashlib
import secrets

from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.api.core.config import settings
from src.api.models.user import User
from src.api.models.user_session import UserSession


@dataclass
class CreatedSession:
    token: str
    expires_at: datetime


def hash_session_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()

def create_session(db: Session, user: User) -> CreatedSession:
    token = secrets.token_urlsafe(32)
    expires_at = datetime.now(timezone.utc).replace(tzinfo=None) + timedelta(
        seconds=settings.SESSION_TTL_SECONDS
    )

    user_session = UserSession(
        user_id=user.id,
        session_hash=hash_session_token(token),
        expires_at=expires_at,
    )
    try:
        db.add(user_session)
        db.commit()
    except Exception as e:
        db.rollback()
        raise e
    return CreatedSession(token=token, expires_at=expires_at)

def validate_session(db: Session, token: str | None) -> User | None:
    if not token:
        return None
    session_hash = hash_session_token(token)
    now = datetime.now(timezone.utc).replace(tzinfo=None)

    statement = (
        select(UserSession)
        .where(
            UserSession.session_hash == session_hash,
            UserSession.expires_at > now,
            UserSession.revoked_at.is_(None),
        )
    )

    user_session = db.execute(statement).scalar_one_or_none()

    if user_session is None:
        return None
    return user_session.user

def revoke_session(db: Session, token: str | None) -> bool:
    if not token:
        return False
    session_hash = hash_session_token(token)

    statement = (
        select(UserSession)
        .where(
            UserSession.session_hash == session_hash,
            UserSession.revoked_at.is_(None),
        )
    )

    user_session = db.execute(statement).scalar_one_or_none()

    if user_session is None:
        return False

    user_session.revoked_at = datetime.now(timezone.utc).replace(tzinfo=None)
    try:
        db.commit()
    except Exception as e:
        db.rollback()
        raise e

    return True