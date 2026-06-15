from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.core.database import get_db

from app.schemas.category_schema import (
    CategoryCreateSchema,
    CategoryResponseSchema
)

from app.services.category_service import (
    create_category,
    get_all_categories
)

from app.middleware.auth_middleware import (
    admin_required
)

router = APIRouter(
    prefix="/api/categories",
    tags=["Categories"]
)


@router.post(
    "/",
    response_model=CategoryResponseSchema
)
def add_category(
    payload: CategoryCreateSchema,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    category = create_category(
        db,
        payload
    )

    if not category:
        raise HTTPException(
            status_code=400,
            detail="Category already exists"
        )

    return category


@router.get(
    "/",
    response_model=list[CategoryResponseSchema]
)
def categories(
    db: Session = Depends(get_db)
):

    return get_all_categories(db)