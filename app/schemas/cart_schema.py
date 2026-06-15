from pydantic import BaseModel
from pydantic import Field
from typing import List
from typing import Optional


class AddToCartSchema(BaseModel):

    product_id: int

    quantity: int = Field(
        gt=0
    )


class UpdateCartSchema(BaseModel):

    quantity: int = Field(
        gt=0
    )


class CartItemResponseSchema(BaseModel):

    id: int
    product_id: int
    quantity: int

    class Config:
        from_attributes = True


class CartResponseSchema(BaseModel):

    id: int
    user_id: int
    items: List[CartItemResponseSchema]

    class Config:
        from_attributes = True
