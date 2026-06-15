from datetime import datetime

from sqlalchemy.orm import Session

from app.models.coupon import Coupon

from app.schemas.coupon_schema import (
    CouponCreateSchema
)


def create_coupon(
    db: Session,
    payload: CouponCreateSchema
):

    existing_coupon = db.query(Coupon).filter(
        Coupon.coupon_code == payload.coupon_code
    ).first()

    if existing_coupon:
        return "COUPON_ALREADY_EXISTS"

    coupon = Coupon(
        coupon_code=payload.coupon_code.upper(),
        discount_type=payload.discount_type,
        discount_value=payload.discount_value,
        minimum_order_amount=payload.minimum_order_amount,
        expiry_date=payload.expiry_date,
        usage_limit=payload.usage_limit
    )

    db.add(coupon)

    db.commit()

    db.refresh(coupon)

    return coupon


def get_all_coupons(db: Session):

    return db.query(Coupon).all()


def validate_coupon(
    db: Session,
    coupon_code: str,
    total_amount: float
):

    coupon = db.query(Coupon).filter(
        Coupon.coupon_code == coupon_code.upper()
    ).first()

    if not coupon:
        return "INVALID_COUPON"

    if not coupon.is_active:
        return "COUPON_INACTIVE"

    if coupon.expiry_date < datetime.utcnow():
        return "COUPON_EXPIRED"

    if coupon.used_count >= coupon.usage_limit:
        return "COUPON_LIMIT_EXCEEDED"

    if total_amount < coupon.minimum_order_amount:
        return "MINIMUM_AMOUNT_REQUIRED"

    discount_amount = 0

    if coupon.discount_type == "PERCENTAGE":

        discount_amount = (
            total_amount *
            coupon.discount_value
        ) / 100

    elif coupon.discount_type == "FIXED":

        discount_amount = coupon.discount_value

    final_amount = total_amount - discount_amount

    if final_amount < 0:
        final_amount = 0

    return {
        "coupon_id": coupon.id,
        "coupon_code": coupon.coupon_code,
        "discount_amount": discount_amount,
        "final_amount": final_amount
    }


def increment_coupon_usage(
    db: Session,
    coupon_id: int
):

    coupon = db.query(Coupon).filter(
        Coupon.id == coupon_id
    ).first()

    if coupon:

        coupon.used_count += 1

        db.commit()

    return coupon


def toggle_coupon_status(
    db: Session,
    coupon_id: int
):

    coupon = db.query(Coupon).filter(
        Coupon.id == coupon_id
    ).first()

    if not coupon:
        return None

    coupon.is_active = not coupon.is_active

    db.commit()

    db.refresh(coupon)

    return coupon