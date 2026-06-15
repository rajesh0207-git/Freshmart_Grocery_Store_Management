from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.core.database import get_db

from app.middleware.auth_middleware import (
    get_current_user,
    admin_required
)

from app.schemas.payment_schema import (
    PaymentCreateSchema,
    PaymentResponseSchema
)

from app.services.payment_service import (
    process_payment,
    get_user_payments,
    get_all_payments,
    create_cashfree_order,
    verify_cashfree_payment
)

router = APIRouter(
    prefix="/api/payments",
    tags=["Payments"]
)


@router.post(
    "/{order_id}",
    response_model=PaymentResponseSchema
)
def make_payment(
    order_id: int,
    payload: PaymentCreateSchema,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    result = process_payment(
        db,
        current_user.id,
        order_id,
        payload.payment_method,
        payload.delivery_address
    )

    if result == "ORDER_NOT_FOUND":

        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    if result == "PAYMENT_ALREADY_EXISTS":

        raise HTTPException(
            status_code=400,
            detail="Payment already processed"
        )

    return result


@router.get(
    "/my-payments",
    response_model=list[PaymentResponseSchema]
)
def my_payments(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    return get_user_payments(
        db,
        current_user.id
    )


@router.get("/admin/all")
def all_payments(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_all_payments(db)

@router.post("/cashfree/session/{order_id}")
def cashfree_session(
    order_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    result = create_cashfree_order(db, current_user.id, order_id)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    return result

@router.post("/cashfree/verify/{order_id}", response_model=PaymentResponseSchema)
def cashfree_verify(
    order_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    result = verify_cashfree_payment(db, current_user.id, order_id)
    if result == "ORDER_NOT_FOUND":
        raise HTTPException(status_code=404, detail="Order not found")
    if result == "PAYMENT_ALREADY_EXISTS":
        raise HTTPException(status_code=400, detail="Payment already processed")
    return result