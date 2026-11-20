from langchain_core.prompts import ChatPromptTemplate
from model import get_llm

def build_profile_chain(state):
    profile_prompt = ChatPromptTemplate.from_messages([
        (
            "system",
            """
            You are an enterprise user profile assistant.

            Your job is to:
            1. Extract professional information.
            2. Update the existing profile.
            3. Identify missing information.
            4. Ask the user for missing information.

            Never fabricate information.
            Preserve previously collected information.
            """
        ),
        (
            "human",
            """
            Existing Profile:
            {profile}

            User Response:
            {query}
            """
        )
    ])
    llm = get_llm(struct=True)
    return profile_prompt | llm

# todo: you have to make it structured output
# todo 2 you have to make the data persist in db as well