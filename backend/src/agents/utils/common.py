from langchain_openai import ChatOpenAI
from src.api.core.config import settings
from src.agents.profile_manager.schema import ExtractedProfile
from src.agents.profile_manager.prompt import RESUME_EXTRACTION_PROMPT

llm = ChatOpenAI(
    model=settings.OPENAI_MODEL,
    api_key=settings.OPENAI_API_KEY,
    base_url=settings.OPENAI_BASE_URL,
    temperature=0,
)

extraction_llm = llm.with_structured_output(ExtractedProfile)

chain = RESUME_EXTRACTION_PROMPT | extraction_llm

profile = chain.invoke({
    "resume_text": resume_text
})

extracted_profile = profile.model_dump()