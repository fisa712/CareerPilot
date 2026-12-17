import secrets
import httpx
import jwt
from jwt import PyJWKClient

from src.api.core.config import settings


async def get_oidc_metadata() -> dict:

    response = httpx.get(settings.OIDC_DISCOVERY_URL, timeout=10.0)
    response.raise_for_status()

    metadata = response.json()
    expected_issuer = settings.OIDC_ISSUER_URL.rstrip("/")
    actual_issuer = metadata.get("issuer", "").rstrip("/")

    if actual_issuer != expected_issuer:
        raise ValueError("OIDC issuer mismatch")

    if "RS256" not in metadata.get("id_token_signing_alg_values_supported", []):
        raise ValueError("Keycloak does not advertise RS256 support")

    if not metadata.get("jwks_uri"):
        raise ValueError("Missing JWKS endpoint")

    return metadata

async def exchange_authorization_code(
        code: str,
        code_verifier: str,
        redirect_uri: str,
        metadata: dict,
) -> dict:
    response = httpx.post(
        metadata["token_endpoint"],
        data={
            "grant_type": "authorization_code",
            "code": code,
            "redirect_uri": redirect_uri,
            "client_id": settings.OIDC_CLIENT_ID,
            "code_verifier": code_verifier,
        },
        auth=(
            settings.OIDC_CLIENT_ID,
            settings.OIDC_CLIENT_SECRET.get_secret_value(),
        ),
        timeout=15.0
    )
    response.raise_for_status()
    return response.json()

async def validate_id_token(
        id_token:str,
        expected_nonce:str,
        metadata: dict,
) -> dict:
    jwks_client = PyJWKClient(
        metadata["jwks_uri"],
        cache_keys=True,
    )
    signing_key = jwks_client.get_signing_key_from_jwt(id_token)
    claims = jwt.decode(
        id_token,
        signing_key.key,
        algorithms=["RS256"],
        audience=settings.OIDC_CLIENT_ID,
        issuer=settings.OIDC_ISSUER_URL.rstrip("/"),
        options={
            "required":[
                "exp","iat","iss","aud","sub","nonce"
            ],
        },
        leeway=60
    )
    # Validate nonce against the original login transaction.
    if not secrets.compare_digest(
        str(claims.get("nonce", "")),
        expected_nonce,
    ):
        raise ValueError("ID token nonce mismatch")

    # When multiple audiences are present, OIDC requires azp.
    audience = claims.get("aud")

    if isinstance(audience, list) and len(audience) > 1:
        if claims.get("azp") != settings.OIDC_CLIENT_ID:
            raise ValueError("ID token authorized party mismatch")
    return claims