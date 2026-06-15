from pydantic import BaseModel
from datetime import time

class DeliverySlotBase(BaseModel):
    slot_name: str
    start_time: time
    end_time: time
    available_capacity: int
    is_active: bool = True

class DeliverySlotCreate(DeliverySlotBase):
    pass

class DeliverySlotUpdate(BaseModel):
    slot_name: str | None = None
    start_time: time | None = None
    end_time: time | None = None
    available_capacity: int | None = None
    is_active: bool | None = None

class DeliverySlotOut(DeliverySlotBase):
    id: int

    class Config:
        orm_mode = True
