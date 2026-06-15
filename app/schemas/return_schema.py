from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.schemas.order_schema import OrderResponseSchema

class CreateReturnSchema(BaseModel):
    order_id: int
    reason: str

class ReturnResponseSchema(BaseModel):
    id: int
    order_id: int
    user_id: int
    reason: str
    status: str
    created_at: datetime
    order: Optional[OrderResponseSchema] = None

    class Config:
        from_attributes = True

class UpdateReturnStatusSchema(BaseModel):
    status: str
