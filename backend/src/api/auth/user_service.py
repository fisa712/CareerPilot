from sqlalchemy import select
from sqlalchemy.orm import Session

from src.api.models.user import User

def get_or_create_user(db: Session, claims) -> User:
    """
        Find a CareerPilot user by Keycloak subject.
        Create the user if this is their first login.
        Update their profile information on subsequent logins.
        """

    keycloak_sub = claims.get("sub", None)
    if not keycloak_sub:
        raise ValueError("No sub defined in claims")

    statement = select(User).where(User.keycloak_sub==keycloak_sub)
    user = db.execute(statement).scalar_one_or_none()

    if user is None:
        user = User(keycloak_sub=keycloak_sub)
        db.add(user)

    user.email = claims.get("email")
    user.email_verified = claims.get("email_verified")
    user.full_name = claims.get("name")
    user.preferred_username = claims.get("preferred_username")

    try:
        db.commit()
        db.refresh(user)
    except Exception as e:
        db.rollback()
        raise e

    return user