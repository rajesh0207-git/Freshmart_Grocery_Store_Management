from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.core.database import get_db

from app.schemas.auth_schema import RegisterSchema
from app.schemas.auth_schema import LoginSchema
from app.schemas.auth_schema import TokenResponseSchema
from app.schemas.auth_schema import UserResponseSchema

from app.services.auth_service import register_user
from app.services.auth_service import login_user

from app.middleware.auth_middleware import get_current_user
from app.middleware.auth_middleware import admin_required

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


@router.post(
    "/register",
    response_model=UserResponseSchema
)
def register(
    payload: RegisterSchema,
    db: Session = Depends(get_db)
):

    user = register_user(db, payload)

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )

    return user


@router.post(
    "/login",
    response_model=TokenResponseSchema
)
def login(
    payload: LoginSchema,
    db: Session = Depends(get_db)
):

    user_data = login_user(
        db,
        payload.email,
        payload.password
    )

    if not user_data:
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials"
        )

    return user_data


@router.get("/me")
def get_me(
    current_user = Depends(get_current_user)
):

    return current_user


@router.get("/admin-only")
def admin_route(
    current_user = Depends(admin_required)
):

    return {
        "message": "Welcome Admin",
        "user": current_user.username
    }