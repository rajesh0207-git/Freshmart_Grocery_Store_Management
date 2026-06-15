from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.core.database import get_db

from app.middleware.auth_middleware import (
    get_current_user
)

from app.schemas.review_schema import (
    ReviewCreateSchema,
    ReviewUpdateSchema,
    ReviewResponseSchema
)

from app.services.review_service import (
    create_review,
    get_product_reviews,
    get_user_reviews,
    update_review,
    delete_review,
    calculate_average_rating
)

router = APIRouter(
    prefix="/api/reviews",
    tags=["Reviews"]
)


@router.post(
    "/{product_id}",
    response_model=ReviewResponseSchema
)
def add_review(
    product_id: int,
    payload: ReviewCreateSchema,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    review = create_review(
        db,
        current_user.id,
        product_id,
        payload.rating,
        payload.review_text
    )

    if review == "PRODUCT_NOT_FOUND":

        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if review == "REVIEW_ALREADY_EXISTS":

        raise HTTPException(
            status_code=400,
            detail="Review already exists"
        )

    return review


@router.get(
    "/product/{product_id}",
    response_model=list[ReviewResponseSchema]
)
def product_reviews(
    product_id: int,
    db: Session = Depends(get_db)
):

    return get_product_reviews(
        db,
        product_id
    )


@router.get(
    "/my-reviews",
    response_model=list[ReviewResponseSchema]
)
def my_reviews(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    return get_user_reviews(
        db,
        current_user.id
    )


@router.put(
    "/{review_id}",
    response_model=ReviewResponseSchema
)
def edit_review(
    review_id: int,
    payload: ReviewUpdateSchema,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    review = update_review(
        db,
        review_id,
        current_user.id,
        payload.rating,
        payload.review_text
    )

    if not review:

        raise HTTPException(
            status_code=404,
            detail="Review not found"
        )

    return review


@router.delete("/{review_id}")
def remove_review(
    review_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    deleted = delete_review(
        db,
        review_id,
        current_user.id
    )

    if not deleted:

        raise HTTPException(
            status_code=404,
            detail="Review not found"
        )

    return {
        "message": "Review deleted successfully"
    }


@router.get("/average/{product_id}")
def average_rating(
    product_id: int,
    db: Session = Depends(get_db)
):

    average = calculate_average_rating(
        db,
        product_id
    )

    return {
        "product_id": product_id,
        "average_rating": average
    }