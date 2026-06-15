from sqlalchemy.orm import Session

from app.models.user import User

from app.schemas.auth_schema import RegisterSchema

from app.core.security import hash_password
from app.core.security import verify_password

from app.core.jwt_handler import create_access_token


def register_user(
    db: Session,
    payload: RegisterSchema
):

    existing_user = db.query(User).filter(
        User.email == payload.email
    ).first()

    if existing_user:
        return None

    new_user = User(
        username=payload.username,
        email=payload.email,
        hashed_password=hash_password(
            payload.password
        ),
        role=payload.role
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


def login_user(
    db: Session,
    email: str,
    password: str
):

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user:
        return None

    valid_password = verify_password(
        password,
        user.hashed_password
    )

    if not valid_password:
        return None

    token = create_access_token({
        "user_id": user.id,
        "email": user.email,
        "role": user.role
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }