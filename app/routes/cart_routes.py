from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.core.database import get_db

from app.middleware.auth_middleware import (
    get_current_user
)

from app.schemas.cart_schema import (
    AddToCartSchema,
    UpdateCartSchema
)

from app.services.cart_service import (
    add_to_cart,
    get_cart,
    update_cart_item,
    remove_cart_item,
    calculate_cart_total
)

router = APIRouter(
    prefix="/api/cart",
    tags=["Cart"]
)


@router.post("/add")
def add_item(
    payload: AddToCartSchema,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    result = add_to_cart(
        db,
        current_user.id,
        payload.product_id,
        payload.quantity
    )

    if result == "PRODUCT_NOT_FOUND":

        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if result == "OUT_OF_STOCK":

        raise HTTPException(
            status_code=400,
            detail="Insufficient stock"
        )

    return {
        "message": "Item added to cart"
    }


@router.get("/")
def user_cart(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    cart = get_cart(
        db,
        current_user.id
    )

    if not cart:
        return {
            "items": [],
            "total_amount": 0
        }

    return calculate_cart_total(cart)


@router.put("/item/{item_id}")
def update_item(
    item_id: int,
    payload: UpdateCartSchema,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    result = update_cart_item(
        db,
        current_user.id,
        item_id,
        payload.quantity
    )

    if result == "OUT_OF_STOCK":

        raise HTTPException(
            status_code=400,
            detail="Insufficient stock"
        )

    if not result:

        raise HTTPException(
            status_code=404,
            detail="Cart item not found"
        )

    return {
        "message": "Cart updated"
    }


@router.delete("/item/{item_id}")
def remove_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    deleted = remove_cart_item(
        db,
        current_user.id,
        item_id
    )

    if not deleted:

        raise HTTPException(
            status_code=404,
            detail="Cart item not found"
        )

    return {
        "message": "Item removed from cart"
    }