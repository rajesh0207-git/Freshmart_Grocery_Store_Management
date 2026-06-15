from pydantic import BaseModel
from datetime import datetime
from app.schemas.product_schema import ProductResponseSchema

class WishlistCreateSchema(BaseModel):
    product_id: int

class WishlistResponseSchema(BaseModel):
    id: int
    user_id: int
    product_id: int
    created_at: datetime
    product: ProductResponseSchema

    class Config:
        from_attributes = True
