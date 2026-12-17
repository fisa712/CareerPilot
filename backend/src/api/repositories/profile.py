from sqlalchemy.orm import Session
from src.api.models.user_profile import UserProfile

def get_profile_by_user_id(db: Session, user_id: int, updates: Dict) -> Profile: