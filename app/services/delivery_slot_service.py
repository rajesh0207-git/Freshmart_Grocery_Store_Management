from sqlalchemy.orm import Session
from app.models.delivery_slot import DeliverySlot
from app.schemas.delivery_slot import DeliverySlotCreate, DeliverySlotUpdate

def create_delivery_slot(db: Session, slot: DeliverySlotCreate):
    db_slot = DeliverySlot(
        slot_name=slot.slot_name,
        start_time=slot.start_time,
        end_time=slot.end_time,
        available_capacity=slot.available_capacity,
        is_active=slot.is_active
    )
    db.add(db_slot)
    db.commit()
    db.refresh(db_slot)
    return db_slot

def get_all_delivery_slots(db: Session, only_active: bool = False):
    query = db.query(DeliverySlot)
    if only_active:
        query = query.filter(DeliverySlot.is_active == True)
    return query.all()

def get_delivery_slot(db: Session, slot_id: int):
    return db.query(DeliverySlot).filter(DeliverySlot.id == slot_id).first()

def update_delivery_slot(db: Session, slot_id: int, slot_update: DeliverySlotUpdate):
    db_slot = get_delivery_slot(db, slot_id)
    if not db_slot:
        return None
    
    update_data = slot_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_slot, key, value)
    
    db.commit()
    db.refresh(db_slot)
    return db_slot

def delete_delivery_slot(db: Session, slot_id: int):
    db_slot = get_delivery_slot(db, slot_id)
    if db_slot:
        db.delete(db_slot)
        db.commit()
        return True
    return False

def book_delivery_slot(db: Session, slot_id: int):
    db_slot = get_delivery_slot(db, slot_id)
    if db_slot and db_slot.available_capacity > 0 and db_slot.is_active:
        db_slot.available_capacity -= 1
        db.commit()
        db.refresh(db_slot)
        return db_slot
    return None
