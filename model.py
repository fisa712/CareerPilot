
import os
from langchain.chat_models import init_chat_model
from dotenv import load_dotenv

load_dotenv()

def get_llm(struct: bool = False):
    model = init_chat_model(
        model = os.getenv("MODEL_NAME"),
        model_provider=os.getenv("MODEL_PROVIDER"),
        temperature=0.1
    )
    return model