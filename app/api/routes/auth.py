from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.api.dependencies import get_current_user
from app.database.database import get_db
from app.database.models import User
from app.services.google_auth import oauth

router = APIRouter()


@router.get("/auth/google")
async def google_login(request: Request):
    redirect_uri = settings.google_redirect_uri
    if not redirect_uri:
        raise HTTPException(status_code=500, detail="GOOGLE_REDIRECT_URI is not configured")
    return await oauth.google.authorize_redirect(request, redirect_uri)


@router.get("/auth/google/callback")
async def google_callback(request: Request, db: Session = Depends(get_db)):
    try:
        token = await oauth.google.authorize_access_token(request)
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Google authentication failed") from exc
    user_info = token.get("userinfo")
    if not user_info:
        user_info = (await oauth.google.get("userinfo", token=token)).json()
    google_id, email = user_info.get("sub"), user_info.get("email")
    if not google_id or not email:
        raise HTTPException(status_code=400, detail="Google did not provide a user identity")
    user = db.query(User).filter(User.google_id == google_id).first()
    if not user:
        user = User(google_id=google_id, email=email)
        db.add(user)
    user.email, user.name, user.picture = email, user_info.get("name"), user_info.get("picture")
    db.commit()
    db.refresh(user)
    request.session.clear()
    request.session["user_id"] = user.id
    frontend_url = settings.frontend_url.rstrip("/")
    return RedirectResponse(url=f"{frontend_url}/dashboard", status_code=303)


@router.post("/auth/logout")
def logout(request: Request):
    request.session.clear()
    return {"message": "Logged out"}


@router.get("/me")
def me(user: User = Depends(get_current_user)):
    return {
        "id": user.id,
        "email": user.email,
        "name": user.name,
        "picture": user.picture,
    }


