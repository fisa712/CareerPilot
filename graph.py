from pydantic import BaseModel, Field, EmailStr, AnyHttpUrl
from typing import TypedDict, Literal, List, Optional
from datetime import date

from model import get_llm
from pathlib import Path
from connection import connect_to_mongodb
from langgraph.graph import StateGraph
from profile import create_user_profile
from prompt import build_profile_chain

class Certificate(BaseModel):
    name: str
    issuer: str
    issue_date: date
    expiry_date: Optional[date]=None
    certificate_public_url: AnyHttpUrl

class Project(BaseModel):
    name: str
    detail: str

class Experience(BaseModel):
    role: str
    company: str
    location: Optional[str]=None
    date_from: date
    date_to: date
    projects : List[Project]


class Profile(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    phone: str = Field(
        pattern=r"^\+?[1-9]\d{7,14}$",
        description="Phone number in international format (E.164)"
    )
    linkedin_user_id: Optional[str]=None
    github_user_id: Optional[str]=None
    years_of_experience: int
    professional_summary: Optional[str]=None
    technical_skills: List[str]
    professional_experience: List[Experience]
    certifications: List[Certificate]= Field(default_factory=list)
    open_source_contributions: Optional[List[str]]=None

class State(BaseModel):
    query: str
    response: str
    profile_status: Literal["complete", "incomplete"]
    profile: Profile

def setup_profile(state: State, query: str):
    state.query = query
    if state.profile_status == "complete":
        print("Profile setup is already complete.")# TODO: add fields to state
        return state

    while True:
        chain = build_profile_chain(state)
        response = chain.invoke({"profile": state, "query": state["query"]})
        if



    profile = create_user_profile(state)


    return state


