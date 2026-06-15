from pydantic import BaseModel
from datetime import datetime


class InventoryUpdateSchema(BaseModel):

    available_stock: int


class InventoryResponseSchema(BaseModel):

    id: int
    product_id: int
    available_stock: int
    updated_at: datetime

    class Config:
        from_attributes = True
