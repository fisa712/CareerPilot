import hashlib
import secrets
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from hmac import compare_digest
from typing import Literal

from sqlalchemy import select, delete
from sqlalchemy.orm import Session

from src.api.core.config import settings
from src.api.models.oidc_transaction import OIDCTransaction

OIDCFlow = Literal["login", "register"]


@dataclass(frozen=True)
class NewOIDCTransaction:
    state: str
    nonce: str
    code_verifier: str
    browser_binding: str
    redirect_uri: str
    flow: OIDCFlow

@dataclass(frozen=True)
class ConsumedOIDCTransaction:
    nonce: str
    code_verifier: str
    redirect_uri: str
    flow: OIDCFlow

def _hash(value: str)-> str:
    return hashlib.sha256(value.encode('utf-8')).hexdigest()

def create_transaction(
        db: Session,
        redirect_uri: str,
        flow: OIDCFlow = "login",
) -> NewOIDCTransaction:
    if flow not in {"login", "register"}:
        raise ValueError("Unsupported OIDC transaction flow")

    state = secrets.token_urlsafe(32)
    nonce = secrets.token_urlsafe(32)

    code_verifier = secrets.token_urlsafe(32)
    browser_binding = secrets.token_urlsafe(32)

    transaction = OIDCTransaction(
        state_hash=_hash(state),
        browser_binding_hash=_hash(browser_binding),
        nonce=nonce,
        code_verifier=code_verifier,
        redirect_uri=redirect_uri,
        flow=flow,
        expires_at=datetime.now(timezone.utc) + timedelta(seconds=settings.OIDC_TRANSACTION_TTL_SECONDS),
    )

    try:
        db.add(transaction)
        db.commit()
    except Exception as e:
        db.rollback()
        raise e

    return NewOIDCTransaction(
        state=state,
        nonce=nonce,
        code_verifier=code_verifier,
        browser_binding=browser_binding,
        redirect_uri=redirect_uri,
        flow=flow,
    )

def consume_transaction(
        db: Session,
        state:str,
        browser_binding: str
) -> ConsumedOIDCTransaction | None:
    state_hash = _hash(state)
    binding_hash = _hash(browser_binding)

    try:
        transaction = db.execute(
            select(OIDCTransaction)
            .where(OIDCTransaction.state_hash == state_hash)
            .with_for_update(nowait=True)
        ).scalar_one_or_none()

        if transaction is None:
            db.rollback()
            return None

        if transaction.expires_at < datetime.now(timezone.utc):
            db.delete(transaction)
            db.commit()
            return None

        if not compare_digest(
            transaction.browser_binding_hash,
            binding_hash
        ):
            db.rollback()
            return None

        result = ConsumedOIDCTransaction(
            nonce=transaction.nonce,
            code_verifier=transaction.code_verifier,
            redirect_uri=transaction.redirect_uri,
            flow=transaction.flow,
        )

        db.delete(transaction)
        db.commit()

        return result
    except Exception as e:
        db.rollback()
        raise e

def delete_expired_transaction(db: Session) -> int:
    result = db.execute(
        delete(OIDCTransaction).where(
            OIDCTransaction.expires_at < datetime.now(timezone.utc)
        )
    )

    db.commit()
    return result.rowcount or 0


