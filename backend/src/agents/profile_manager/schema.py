from typing import Optional, Any, Literal
from typing_extensions import TypedDict

from pydantic import BaseModel, Field

class EducationEntry(BaseModel):
    degree: str | None = None
    institution: str | None = None
    field_of_study: str | None = None
    start_date: str | None = None
    end_date: str | None = None
    grade: str | None = None

class ExperienceEntry(BaseModel):
    job_title: str | None = None
    company: str | None = None
    location: str | None = None
    start_date: str | None = None
    end_date: str | None = None
    is_current: bool = False
    responsibilities: list[str] = Field(default_factory=list)
    achievements: list[str] = Field(default_factory=list)

class CertificationEntry(BaseModel):
    name: str
    issuing_organization: str | None = None
    issue_date: str | None = None
    expiry_date: str | None = None

class ProjectEntry(BaseModel):
    name: str
    description: str | None = None
    technologies: list[str] = Field(default_factory=list)
    url: str | None = None


class ExtractedProfile(BaseModel):

    # Personal information
    full_name: str | None = None
    email: str | None = None
    phone: str | None = None
    location: str | None = None

    # Professional links
    linkedin_url: str | None = None
    github_url: str | None = None
    portfolio_url: str | None = None

    # Professional information
    current_job_title: str | None = None
    professional_summary: str | None = None

    skills: list[str] = Field(default_factory=list)
    education: list[EducationEntry] = Field(default_factory=list)
    experience: list[ExperienceEntry] = Field(default_factory=list)

    certifications: list[CertificationEntry] = Field(default_factory=list)
    projects: list[ProjectEntry] = Field(default_factory=list)



# Graph-State

class ProfileManagerState(TypedDict, total=False):

    user_id: int
    resume_id: int

    # Resume processing
    resume_text: str

    # Profile information
    extracted_profile: dict[str, Any]
    # original_profile: dict[str, Any]

    # Validation
    missing_required_fields: list[str]
    validation_errors: list[str]
    profile_complete: bool

    # User interaction
    questions: list[str]
    user_answers: dict[str, Any]
    user_confirmed: bool
    correction_requested: bool

    # Workflow management
    status: Literal[
        "processing",
        "awaiting_answers",
        "awaiting_confirmation",
        "completed",
        "failed",
    ]
    error_message: str | None