from authlib.integrations.starlette_client import OAuth
from src.api.core.config import settings


oauth = OAuth()

oauth.register(
    name='keycloak',
    client_id=settings.OIDC_CLIENT_ID,
    client_secret=settings.OIDC_CLIENT_SECRET.get_secret_value(),
    server_metadata_url=settings.OIDC_DISCOVERY_URL,
    client_kwargs={
        'scope': settings.OIDC_SCOPES,
        # 'code_challenge_method': 'S256' | removed
    }
)