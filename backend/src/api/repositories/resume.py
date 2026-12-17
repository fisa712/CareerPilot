from sqlalchemy.orm import Session
from src.api.models.resume import Resume

def get_resume_text_by_id(db:Session, user_id: int):
    resume = (
        db.query(Resume)
        .filter(Resume.user_id == user_id)
        .first()
    )
    if not resume:
        raise LookupError(f"No resume found for user_id {user_id}")
    return resume.extracted_text