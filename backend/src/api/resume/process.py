import io
import uuid
import zipfile

from pathlib import Path

from docx import Document
from pypdf import PdfReader


MAX_FILE_SIZE = 5 * 1024 * 1024

ALLOWED_EXTENSIONS = {".pdf", ".docx"}

STORAGE_DIR = Path("private_storage/resumes")
print("STORAGE_DIR", STORAGE_DIR)

class ResumeValidationError(Exception):
    pass


def validate_resume(filename: str, content: bytes) -> str:
    extension = Path(filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise ResumeValidationError(
            "Only PDF and DOCX files are supported."
        )

    if not content:
        raise ResumeValidationError("The uploaded file is empty.")

    if len(content) > MAX_FILE_SIZE:
        raise ResumeValidationError(
            "File size must not exceed 5 MB."
        )

    if extension == ".pdf":
        if not content.startswith(b"%PDF-"):
            raise ResumeValidationError("Invalid PDF file.")

    if extension == ".docx":
        try:
            with zipfile.ZipFile(io.BytesIO(content)) as archive:
                if "word/document.xml" not in archive.namelist():
                    raise ResumeValidationError("Invalid DOCX file.")
        except zipfile.BadZipFile:
            raise ResumeValidationError("Invalid DOCX file.")

    return extension

from docx import Document
from docx.table import Table
from docx.text.paragraph import Paragraph
import io


def extract_docx_text(content: bytes) -> str:
    document = Document(io.BytesIO(content))

    extracted_sections = []

    for element in document.element.body.iterchildren():

        if element.tag.endswith("}p"):
            paragraph = Paragraph(element, document)

            text = paragraph.text.strip()

            if text:
                extracted_sections.append(text)

        elif element.tag.endswith("}tbl"):
            table = Table(element, document)

            for row in table.rows:
                cells = [
                    cell.text.strip().replace("\n", " ")
                    for cell in row.cells
                ]

                row_text = " | ".join(
                    cell for cell in cells if cell
                )

                if row_text:
                    extracted_sections.append(row_text)

    return "\n".join(extracted_sections)

def extract_resume_text(content: bytes, extension: str) -> str:

    if extension == ".pdf":
        reader = PdfReader(io.BytesIO(content))

        if reader.is_encrypted:
            raise ResumeValidationError(
                "Password-protected PDFs are not supported."
            )

        text = "\n".join(
            page.extract_text() or ""
            for page in reader.pages
        )

    elif extension == ".docx":
        text = extract_docx_text(content)
    else:
        raise ResumeValidationError("Unsupported file format.")

    if not text.strip():
        raise ResumeValidationError(
            "Could not extract readable text from this resume."
        )

    return text


def save_resume_file(content: bytes) -> str:
    STORAGE_DIR.mkdir(parents=True, exist_ok=True)

    storage_key = f"{uuid.uuid4().hex}"

    file_path = STORAGE_DIR / storage_key

    file_path.write_bytes(content)

    return storage_key


def delete_resume_file(storage_key: str) -> None:
    file_path = STORAGE_DIR / storage_key

    if file_path.exists():
        file_path.unlink()