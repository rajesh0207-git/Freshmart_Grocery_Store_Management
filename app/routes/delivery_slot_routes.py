from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.delivery_slot import DeliverySlotCreate, DeliverySlotUpdate, DeliverySlotOut
from app.services.delivery_slot_service import (
    create_delivery_slot,
    get_all_delivery_slots,
    get_delivery_slot,
    update_delivery_slot,
    delete_delivery_slot,
    book_delivery_slot
)
from app.middleware.auth_middleware import admin_required, get_current_user

router = APIRouter(
    prefix="/api/delivery-slots",
    tags=["Delivery Slots"]
)

@router.post("/", response_model=DeliverySlotOut)
def add_delivery_slot(
    payload: DeliverySlotCreate,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):
    return create_delivery_slot(db, payload)

@router.get("/", response_model=list[DeliverySlotOut])
def get_delivery_slots(
    only_active: bool = False,
    db: Session = Depends(get_db)
):
    return get_all_delivery_slots(db, only_active=only_active)

@router.get("/{slot_id}", response_model=DeliverySlotOut)
def get_slot(
    slot_id: int,
    db: Session = Depends(get_db)
):
    slot = get_delivery_slot(db, slot_id)
    if not slot:
        raise HTTPException(status_code=404, detail="Slot not found")
    return slot

@router.put("/{slot_id}", response_model=DeliverySlotOut)
def update_slot(
    slot_id: int,
    payload: DeliverySlotUpdate,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):
    slot = update_delivery_slot(db, slot_id, payload)
    if not slot:
        raise HTTPException(status_code=404, detail="Slot not found")
    return slot

@router.delete("/{slot_id}")
def delete_slot(
    slot_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):
    success = delete_delivery_slot(db, slot_id)
    if not success:
        raise HTTPException(status_code=404, detail="Slot not found")
    return {"message": "Delivery slot deleted successfully"}

@router.post("/{slot_id}/book")
def book_slot(
    slot_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    slot = book_delivery_slot(db, slot_id)
    if not slot:
        raise HTTPException(status_code=400, detail="Slot unavailable or capacity full")
    return {"message": "Slot booked successfully", "slot": slot}
