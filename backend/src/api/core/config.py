from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import SecretStr

class Settings(BaseSettings):
    # application
    APP_NAME: str = 'CareerPilot'
    APP_ENVIRONMENT: str = 'development'
    DEBUG: bool = True

    # frontend and backend
    FE_URL: str = 'http://localhost:5173'
    BE_URL: str = 'http://localhost:9000'

    # keycloack
    OIDC_ISSUER_URL: str
    OIDC_CLIENT_ID: str
    OIDC_CLIENT_SECRET: SecretStr
    OIDC_REDIRECT_URI: str
    OIDC_SCOPES:str

    DATABASE_URL: str

    OIDC_TRANSACTION_TTL_SECONDS: int = 600
    COOKIE_SECURE: bool = True
    OIDC_BROWSER_COOKIE_NAME: str = "cp_oidx_tx" # "__Host-cp_oidx_tx" -> prod

    #session
    SESSION_TTL_SECONDS: int = 900
    SESSION_COOKIE_NAME: str = "cp_session"

    SESSION_COOKIE_SECURE: bool = False # http
    SESSION_COOKIE_SAMESITE: str = "lax"

    OPENAI_API_KEY: str
    OPENAI_BASE_URL: str
    OPENAI_MODEL: str

    model_config = SettingsConfigDict(
        env_file='.env',
        env_file_encoding='utf-8',
        extra='ignore'
    )
    @property
    def OIDC_DISCOVERY_URL(self):
        return (
            f"{self.OIDC_ISSUER_URL.rstrip('/')}"
            "/.well-known/openid-configuration"
        )

lru_cache(maxsize=1)
def get_settings():
    return Settings()

settings = get_settings()
