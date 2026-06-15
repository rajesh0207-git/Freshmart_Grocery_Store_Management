from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.core.database import get_db

from app.middleware.auth_middleware import (
    admin_required,
    get_current_user
)

from app.schemas.coupon_schema import (
    CouponCreateSchema,
    CouponResponseSchema,
    ApplyCouponSchema
)

from app.services.coupon_service import (
    create_coupon,
    get_all_coupons,
    validate_coupon,
    toggle_coupon_status
)

router = APIRouter(
    prefix="/api/coupons",
    tags=["Coupons"]
)


@router.post(
    "/",
    response_model=CouponResponseSchema
)
def add_coupon(
    payload: CouponCreateSchema,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    result = create_coupon(
        db,
        payload
    )

    if result == "COUPON_ALREADY_EXISTS":

        raise HTTPException(
            status_code=400,
            detail="Coupon already exists"
        )

    return result


@router.get(
    "/",
    response_model=list[CouponResponseSchema]
)
def coupons(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_all_coupons(db)


@router.post("/apply")
def apply_coupon(
    payload: ApplyCouponSchema,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    result = validate_coupon(
        db,
        payload.coupon_code,
        payload.total_amount
    )

    if result == "INVALID_COUPON":

        raise HTTPException(
            status_code=400,
            detail="Invalid coupon"
        )

    if result == "COUPON_INACTIVE":

        raise HTTPException(
            status_code=400,
            detail="Coupon inactive"
        )

    if result == "COUPON_EXPIRED":

        raise HTTPException(
            status_code=400,
            detail="Coupon expired"
        )

    if result == "COUPON_LIMIT_EXCEEDED":

        raise HTTPException(
            status_code=400,
            detail="Coupon usage limit exceeded"
        )

    if result == "MINIMUM_AMOUNT_REQUIRED":

        raise HTTPException(
            status_code=400,
            detail="Minimum order amount not reached"
        )

    return result


@router.put("/{coupon_id}/toggle")
def toggle_coupon(
    coupon_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    coupon = toggle_coupon_status(
        db,
        coupon_id
    )

    if not coupon:

        raise HTTPException(
            status_code=404,
            detail="Coupon not found"
        )

    return {
        "message": "Coupon status updated",
        "is_active": coupon.is_active
    }