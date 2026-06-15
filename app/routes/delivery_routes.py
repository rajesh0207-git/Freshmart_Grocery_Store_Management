from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.core.database import get_db

from app.middleware.auth_middleware import (
    get_current_user,
    admin_required
)

from app.schemas.delivery_schema import (
    DeliveryCreateSchema,
    DeliveryUpdateSchema,
    DeliveryResponseSchema
)

from app.services.delivery_service import (
    create_delivery,
    get_user_deliveries,
    get_single_delivery,
    get_all_deliveries,
    update_delivery_status
)

router = APIRouter(
    prefix="/api/deliveries",
    tags=["Deliveries"]
)


@router.post(
    "/{order_id}",
    response_model=DeliveryResponseSchema
)
def create_new_delivery(
    order_id: int,
    payload: DeliveryCreateSchema,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    delivery = create_delivery(
        db,
        order_id,
        payload.delivery_address
    )

    if delivery == "ORDER_NOT_FOUND":

        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    if delivery == "DELIVERY_ALREADY_EXISTS":

        raise HTTPException(
            status_code=400,
            detail="Delivery already exists"
        )

    return delivery


@router.get(
    "/my-deliveries",
    response_model=list[DeliveryResponseSchema]
)
def my_deliveries(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    return get_user_deliveries(
        db,
        current_user.id
    )


@router.get(
    "/{delivery_id}",
    response_model=DeliveryResponseSchema
)
def single_delivery(
    delivery_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    delivery = get_single_delivery(
        db,
        delivery_id,
        current_user.id
    )

    if not delivery:

        raise HTTPException(
            status_code=404,
            detail="Delivery not found"
        )

    return delivery


@router.get("/admin/all")
def all_deliveries(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_all_deliveries(db)


@router.put("/{delivery_id}/status")
def change_delivery_status(
    delivery_id: int,
    payload: DeliveryUpdateSchema,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    delivery = update_delivery_status(
        db,
        delivery_id,
        payload.delivery_status
    )

    if not delivery:

        raise HTTPException(
            status_code=404,
            detail="Delivery not found"
        )

    return {
        "message": "Delivery status updated",
        "status": delivery.delivery_status
    }