import base64
import hashlib
from urllib.parse import urlencode

import httpx
import jwt
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse, Response
from sqlalchemy.orm import Session

from src.api.core.config import settings
from src.api.database.connection import get_db

from src.api.auth.transaction_service import OIDCFlow, create_transaction, consume_transaction
from src.api.auth.user_service import get_or_create_user
from src.api.auth.session_service import (
    create_session,
    revoke_session,
    validate_session,
)
from src.api.auth.token_service import (
    get_oidc_metadata,
    exchange_authorization_code,
    validate_id_token
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)

async def _start_oidc_flow(
        db: Session,
        prompt: str | None,
        flow: OIDCFlow,
) -> RedirectResponse:
    # 1. Retrieve Keycloak's OIDC discovery metadata.
    try:
        response = httpx.get(
            settings.OIDC_DISCOVERY_URL,
            timeout=10.0,
        )
        response.raise_for_status()
        metadata = response.json()
    except (httpx.HTTPError, ValueError):
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve Keycloak OIDC configuration"
        )

    if metadata.get("issuer") != settings.OIDC_ISSUER_URL:
        raise HTTPException(
            status_code=502,
            detail="Keycloak issuer does not match configured issuer"
        )

    authorization_endpoint = metadata.get("authorization_endpoint")

    if not authorization_endpoint:
        raise HTTPException(
            status_code=502,
            detail="Keycloak authorization endpoint is missing"
        )

    # 2. Create and persist the temporary transaction.
    transaction = create_transaction(
        db=db,
        redirect_uri=settings.OIDC_REDIRECT_URI,
        flow=flow,
    )

    # 3. Generate the PKCE S256 challenge from the stored verifier.
    challenge_digest = hashlib.sha256(
        transaction.code_verifier.encode("ascii")
    ).digest()

    code_challenge = (
        base64.urlsafe_b64encode(challenge_digest)
        .rstrip(b"=")
        .decode("ascii")
    )

    # 4. Construct the authorization request.
    params = {
        "client_id": settings.OIDC_CLIENT_ID,
        "response_type": "code",
        "redirect_uri": transaction.redirect_uri,
        "scope": settings.OIDC_SCOPES,
        "state": transaction.state,
        "nonce": transaction.nonce,
        "code_challenge": code_challenge,
        "code_challenge_method": "S256",
    }
    if prompt:
        params["prompt"] = prompt
    authorization_url = (
        f"{authorization_endpoint}?{urlencode(params)}"
    )

    redirect_response = RedirectResponse(
        url=authorization_url,
        status_code=302,
    )

    redirect_response.set_cookie(
        key=settings.OIDC_BROWSER_COOKIE_NAME,
        value=transaction.browser_binding,
        max_age=settings.OIDC_TRANSACTION_TTL_SECONDS,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite="lax",
        path="/"
    )
    return redirect_response

@router.get("/login")
async def login(db: Session = Depends(get_db)):
    return await _start_oidc_flow(db=db, prompt=None, flow="login")

@router.get("/register")
async def register():
    try:
        response = httpx.get(
            settings.OIDC_DISCOVERY_URL,
            timeout=10.0,
        )
        response.raise_for_status()
        metadata = response.json()
    except (httpx.HTTPError, ValueError):
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve Keycloak OIDC configuration"
        )

    if metadata.get("issuer") != settings.OIDC_ISSUER_URL:
        raise HTTPException(
            status_code=502,
            detail="Keycloak issuer does not match configured issuer"
        )

    logout_endpoint = metadata.get("end_session_endpoint")
    if not logout_endpoint:
        raise HTTPException(
            status_code=502,
            detail="Keycloak logout endpoint is missing"
        )

    registration_start_uri = (
        f"{settings.BE_URL.rstrip('/')}/auth/register/start"
    )
    logout_params = urlencode({
        "client_id": settings.OIDC_CLIENT_ID,
        "post_logout_redirect_uri": registration_start_uri,
    })
    logout_url = (
        f"{logout_endpoint}?{logout_params}"
    )
    return RedirectResponse(url=logout_url, status_code=302)

@router.get("/register/start")
async def start_registration(db: Session = Depends(get_db)):
    return await _start_oidc_flow(db=db, prompt="create", flow="register")

@router.get("/me")
async def get_current_user(
        request: Request,
        db: Session = Depends(get_db),
):
    user = validate_session(
        db=db,
        token=request.cookies.get(settings.SESSION_COOKIE_NAME),
    )
    if user is None:
        raise HTTPException(status_code=401, detail="Not authenticated")

    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "preferred_username": user.preferred_username,
    }

@router.post("/logout")
async def logout(
        request: Request,
        db: Session = Depends(get_db),
):
    revoke_session(
        db=db,
        token=request.cookies.get(settings.SESSION_COOKIE_NAME),
    )
    response = Response(status_code=204)
    response.delete_cookie(
        key=settings.SESSION_COOKIE_NAME,
        secure=settings.SESSION_COOKIE_SECURE,
        samesite=settings.SESSION_COOKIE_SAMESITE,
        path="/",
    )
    return response

@router.get("/callback")
async def auth_callback(
        request: Request,
        code: str | None = None,
        state: str | None = None,
        error: str | None = None,
        db: Session = Depends(get_db),
):
    # 1. Require the authorization state.
    if not state:
        raise HTTPException(
            status_code=400,
            detail="Missing authorization state"
        )
    # 2. Retrieve the browser-binding cookie
    browser_binding = request.cookies.get(settings.OIDC_BROWSER_COOKIE_NAME)
    if not browser_binding:
        raise HTTPException(
            status_code=400,
            detail="Missing OIDC browser transaction cookie",
        )
    # 3. Validate and consume the transaction.
    transaction = consume_transaction(
        db=db,
        state=state,
        browser_binding=browser_binding,
    )
    if transaction is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid, expired, or already used login transaction",
        )
    if error:
        raise HTTPException(
            status_code=400,
            detail="Keycloak authentication was not completed"
        )
    if not code:
        raise HTTPException(
            status_code=400,
            detail="Missing authorization code"
        )
    # 5. Ensure the callback uses the original redirect URI.
    if transaction.redirect_uri != settings.OIDC_REDIRECT_URI:
        raise HTTPException(
            status_code=400,
            detail="OIDC redirect URI mismatch",
        )

    try:
        # 6. Retrieve Keycloak metadata.
        metadata = await get_oidc_metadata()
        # 7. Exchange authorization code using the PKCE verifier.
        token_data= await exchange_authorization_code(
            code=code,
            code_verifier=transaction.code_verifier,
            redirect_uri=transaction.redirect_uri,
            metadata=metadata,
        )
        id_token = token_data.get("id_token")
        if not id_token:
            raise ValueError("Keycloak did not return an ID token")

        # 8. Validate the ID token.
        claims = await validate_id_token(
            id_token=id_token,
            expected_nonce=transaction.nonce,
            metadata=metadata,
        )
    except (
        httpx.HTTPError,
        jwt.PyJWTError,
        jwt.PyJWKClientError,
        ValueError,
        KeyError,
    ):
        raise HTTPException(
            status_code=502,
            detail = "Unable to complete OIDC authentication",
        )

    if transaction.flow == "register":
        return await _start_oidc_flow(db=db, prompt="login", flow="login")

    # Create or retrieve the CareerPilot user
    user = get_or_create_user(
        db=db,
        claims=claims,
    )
    created_session = create_session(
        db=db,
        user=user,
    )
    # Redirect the browser to the React frontend
    response = RedirectResponse(
        url=settings.FE_URL.rstrip("/") + "/home",
        status_code=303,
    )

    # Set the opaque session token in an HttpOnly cookie
    response.set_cookie(
        key=settings.SESSION_COOKIE_NAME,
        value=created_session.token,
        max_age=settings.SESSION_TTL_SECONDS,
        httponly=True,
        secure=settings.SESSION_COOKIE_SECURE,
        samesite=settings.SESSION_COOKIE_SAMESITE,
        path="/",
    )
    return response
