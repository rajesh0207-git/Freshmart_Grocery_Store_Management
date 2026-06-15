from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class DeliveryCreateSchema(BaseModel):

    delivery_address: str


class DeliveryUpdateSchema(BaseModel):

    delivery_status: str


class DeliveryResponseSchema(BaseModel):

    id: int
    order_id: int
    delivery_address: str
    delivery_status: str
    estimated_time: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
