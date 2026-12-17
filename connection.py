import os
from functools import lru_cache
from pathlib import Path
from urllib.parse import quote_plus
from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.database import Database


_PROJECT_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(_PROJECT_ROOT / ".env.local")
load_dotenv(_PROJECT_ROOT / ".env")


@lru_cache(maxsize=1)
def get_mongo_client() -> MongoClient:
    host, username, password, port = os.getenv("MONGODB_HOST"), os.getenv("MONGODB_USERNAME"), os.getenv("MONGODB_PASSWORD"), os.getenv("MONGODB_PORT")
    uri = f"mongodb://{quote_plus(username)}:{quote_plus(password)}@{host}:{port}/"
    if not uri:
        raise RuntimeError("MONGODB_URI is not set in the environment or .env file")

    return MongoClient(uri, serverSelectionTimeoutMS=5000)


def get_database() -> Database:
    database_name = os.getenv("MONGODB_DATABASE")
    if not database_name:
        raise RuntimeError(
            "MONGODB_DATABASE is not set in the environment or .env file"
        )

    return get_mongo_client()[database_name]


def connect_to_mongodb() -> Database:
    database = get_database()
    client = get_mongo_client()
    client.admin.command("ping")
    return database


def close_mongo_connection() -> None:
    if get_mongo_client.cache_info().currsize:
        get_mongo_client().close()
        get_mongo_client.cache_clear()
