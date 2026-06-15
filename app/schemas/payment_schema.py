from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class PaymentCreateSchema(BaseModel):

    payment_method: str
    delivery_address: str


class PaymentResponseSchema(BaseModel):

    id: int
    order_id: int
    payment_method: str
    payment_status: str
    amount: float
    transaction_id: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
