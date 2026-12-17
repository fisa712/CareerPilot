from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session

from src.api.models.resume import Resume
from src.api.resume.process import (
    ResumeValidationError,
    validate_resume,
    extract_resume_text,
    save_resume_file,
    delete_resume_file,
)

# Replace these with the actual paths in your project.
from src.api.database.connection import get_db
from src.api.auth.router import get_current_user


router = APIRouter(
    prefix="/api/v1/resumes",
    tags=["Resumes"],
)


@router.post("/upload")
def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    new_storage_key = None

    try:
        # Read at most 5 MB + 1 byte to enforce the size limit.
        content = file.file.read(5 * 1024 * 1024 + 1)

        extension = validate_resume(
            file.filename or "",
            content,
        )

        extracted_text = extract_resume_text(
            content,
            extension,
        )

        # Save the new file before replacing the old one.
        new_storage_key = save_resume_file(content)
        resm_query = db.query(Resume)
        existing_resume = (
            db.query(Resume)
            .filter(Resume.user_id == current_user.get("id"))
            .first()
        )

        old_storage_key = None

        content_type = (
            "application/pdf"
            if extension == ".pdf"
            else "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        )

        if existing_resume:
            old_storage_key = existing_resume.storage_key

            existing_resume.original_filename = file.filename
            existing_resume.storage_key = new_storage_key
            existing_resume.content_type = content_type
            existing_resume.file_size = len(content)
            existing_resume.extracted_text = extracted_text
            existing_resume.parsing_status = "completed"

            resume = existing_resume

        else:
            resume = Resume(
                user_id=current_user.get("id"),
                original_filename=file.filename,
                storage_key=new_storage_key,
                content_type=content_type,
                file_size=len(content),
                extracted_text=extracted_text,
                parsing_status="completed",
            )

            db.add(resume)

        db.commit()
        db.refresh(resume)

        # Delete the old file only after the DB transaction succeeds.
        if old_storage_key:
            delete_resume_file(old_storage_key)

        return {
            "resume_id": resume.id,
            "filename": resume.original_filename,
            "file_size": resume.file_size,
            "parsing_status": resume.parsing_status,
            "message": "Resume uploaded successfully.",
        }

    except ResumeValidationError as exc:
        if new_storage_key:
            delete_resume_file(new_storage_key)

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    except Exception:
        db.rollback()

        if new_storage_key:
            delete_resume_file(new_storage_key)

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Resume upload failed.",
        )

    finally:
        file.file.close()