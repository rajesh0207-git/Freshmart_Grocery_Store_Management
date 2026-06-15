from pydantic import BaseModel
from pydantic import Field
from typing import Optional
from datetime import datetime


class ProductCreateSchema(BaseModel):

    name: str = Field(
        min_length=2,
        max_length=255
    )

    description: Optional[str] = None

    category_id: int

    price: float

    stock_quantity: int

    image: Optional[str] = None

    brand: Optional[str] = None

    is_discounted: Optional[bool] = False

    discount_percent: Optional[float] = 0.0


class ProductUpdateSchema(BaseModel):

    name: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[int] = None
    price: Optional[float] = None
    stock_quantity: Optional[int] = None
    image: Optional[str] = None
    brand: Optional[str] = None
    is_discounted: Optional[bool] = None
    discount_percent: Optional[float] = None


class ProductResponseSchema(BaseModel):

    id: int
    name: str
    description: Optional[str]
    category_id: int
    price: float
    stock_quantity: int
    image: Optional[str]
    brand: Optional[str] = None
    is_discounted: Optional[bool] = False
    discount_percent: Optional[float] = 0.0
    created_at: datetime

    class Config:
        from_attributes = True
