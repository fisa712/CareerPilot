from pydantic import BaseModel


class Resume(BaseModel):
    file_name: str
    file_format: str
    path: str


class Profile(BaseModel):
    first_name: str
    last_name: str
    resume:Resume