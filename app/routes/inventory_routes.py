from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy.orm import Session

from app.core.database import get_db

from app.middleware.auth_middleware import (
    admin_required
)

from app.schemas.inventory_schema import (
    InventoryUpdateSchema,
    InventoryResponseSchema
)

from app.services.inventory_service import (
    get_all_inventory,
    get_single_inventory,
    update_inventory,
    get_low_stock_products
)

router = APIRouter(
    prefix="/api/inventory",
    tags=["Inventory"]
)


@router.get(
    "/",
    response_model=list[InventoryResponseSchema]
)
def all_inventory(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_all_inventory(db)


@router.get(
    "/{product_id}",
    response_model=InventoryResponseSchema
)
def single_inventory(
    product_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    inventory = get_single_inventory(
        db,
        product_id
    )

    if not inventory:

        raise HTTPException(
            status_code=404,
            detail="Inventory not found"
        )

    return inventory


@router.put(
    "/{product_id}",
    response_model=InventoryResponseSchema
)
def edit_inventory(
    product_id: int,
    payload: InventoryUpdateSchema,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    inventory = update_inventory(
        db,
        product_id,
        payload.available_stock
    )

    if not inventory:

        raise HTTPException(
            status_code=404,
            detail="Inventory not found"
        )

    return inventory


@router.get("/alerts/low-stock")
def low_stock_alerts(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_low_stock_products(db)