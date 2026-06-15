from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.core.database import get_db

from app.middleware.auth_middleware import (
    get_current_user,
    admin_required
)

from app.schemas.order_schema import (
    OrderResponseSchema,
    UpdateOrderStatusSchema,
    PlaceOrderSchema
)

from app.services.order_service import (
    place_order,
    get_user_orders,
    get_single_order,
    get_all_orders,
    update_order_status
)

router = APIRouter(
    prefix="/api/orders",
    tags=["Orders"]
)


@router.post("/")
def create_order(
    payload: PlaceOrderSchema,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    result = place_order(
        db,
        current_user.id,
        payload.coupon_code,
        payload.redeem_points,
        payload.delivery_slot_id
    )

    # EMPTY CART
    if result == "EMPTY_CART":

        raise HTTPException(
            status_code=400,
            detail="Cart is empty"
        )

    # OUT OF STOCK
    if result == "OUT_OF_STOCK":

        raise HTTPException(
            status_code=400,
            detail="Some products are out of stock"
        )

    # PRODUCT NOT FOUND
    if result == "PRODUCT_NOT_FOUND":

        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    # INVENTORY NOT FOUND
    if result == "INVENTORY_NOT_FOUND":

        raise HTTPException(
            status_code=404,
            detail="Inventory not found"
        )

    # SLOT UNAVAILABLE
    if result == "SLOT_UNAVAILABLE":

        raise HTTPException(
            status_code=400,
            detail="Selected delivery slot is unavailable or capacity is full"
        )

    return {
        "message": "Order placed successfully",
        "order_id": result.id,
        "total_amount": result.total_amount,
        "status": result.order_status
    }

@router.get(
    "/my-orders",
    response_model=list[OrderResponseSchema]
)
def my_orders(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    return get_user_orders(
        db,
        current_user.id
    )


@router.get(
    "/{order_id}",
    response_model=OrderResponseSchema
)
def single_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    order = get_single_order(
        db,
        order_id,
        current_user.id
    )

    if not order:

        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return order


@router.get("/admin/all")
def all_orders(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_all_orders(db)


@router.put("/{order_id}/status")
def change_order_status(
    order_id: int,
    payload: UpdateOrderStatusSchema,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    order = update_order_status(
        db,
        order_id,
        payload.order_status
    )

    if not order:

        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    return {
        "message": "Order status updated",
        "status": order.order_status
    }

@router.put("/{order_id}/cancel", response_model=OrderResponseSchema)
def cancel_order_endpoint(
    order_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        from app.services.order_service import cancel_order
        order = cancel_order(
            db=db,
            order_id=order_id,
            user_id=current_user.id
        )
        return order
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )