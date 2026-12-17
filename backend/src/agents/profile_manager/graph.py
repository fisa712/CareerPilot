from langgraph.graph import StateGraph, END
from langgraph.types import interrupt

from schema import ProfileManagerState
from prompt import RESUME_EXTRACTION_PROMPT
from src.agents.utils.common import extraction_llm
from src.api.repositories.resume import get_resume_text_by_id
from src.api.database.connection import SessionLocal

REQUIRED_FIELDS = (
    "full_name",
    "email",
    "phone",
    "location",
    "professional_summary",
    "skills",
    "education",
)
OPTIONAL_FIELDS = (
    "current_job_title",
    "experience",
    "certifications",
    "projects",
    "linkedin_url",
    "github_url",
    "portfolio_url",
)

def router_node(state):
    # profile_complete = state.get("profile_complete", False)
    #
    # if profile_complete:
    #     return "next_workflow"

    return "profile_manager"

def profile_update_node(state):
    missing_fields = state.get("missing_required_fields", [])
    if missing_fields:
        reply = interrupt({
            "type": "complete_profile",
            "required_fields": missing_fields ,
            "optional_fields": OPTIONAL_FIELDS,
            "allow_skip_optional": True,
        })
        updates = reply.get("answers", {})
        skipped = reply.get("skip_optional", [])
    else:
        updates = state.get("extracted_profile", {})
        skipped = []

    with SessionLocal() as db:
        merge_profile_fields(
            db,
            user_id=state.get("user_id"),
            updates=updates,
        )
    return {"skipped_optional_fields": skipped}

def profile_validator_node(state):
    with SessionLocal() as db:
        profile = get_profile_by_user_id(db, state["user_id"])
        missing = [
            field for field in REQUIRED_FIELDS
            if not has_value(getattr(profile, field))
        ]

        profile.completion_status = (
            "completed" if not missing else "incomplete"
        )
        db.commit()

    return {
        "missing_required_fields": missing,
        "profile_complete": not missing,
        "status": "completed" if not missing else "awaiting_answers",
    }

def profile_manager_node(state):
    user_id = state.get("user_id")
    if not user_id:
        raise ValueError("user_id is required to load the resume.")

    with SessionLocal() as db:
        resume_text = get_resume_text_by_id(db, user_id)

    chain = RESUME_EXTRACTION_PROMPT | extraction_llm
    profile = chain.invoke({
        "resume_text": resume_text
    })

    extracted_profile = profile.model_dump()

    return extracted_profile


def profile_validator_node(state):
    return "profile_validator"


builder = StateGraph(ProfileManagerState)

builder.add_node("router", router_node)
builder.add_node("profile_manager", profile_manager_node)
builder.add_node("profile_validator", profile_validator_node)

builder.set_entry_point("router")

builder.add_conditional_edges(
    "router",
    lambda state: (
        "profile_manager"
        if not state.get("profile_complete", False)
        else END
    ),
    {
        "profile_manager": "profile_manager",
        END: END
    }
)

builder.add_edge(
    "profile_manager",
    "profile_validator"
)

builder.add_conditional_edges(
    "profile_validator",
    lambda state: (
        "complete"
        if state.get("profile_complete", False)
        else "incomplete"
    ),
    {
        "complete": END,
        "incomplete": "profile_manager"
    }
)

graph = builder.compile()