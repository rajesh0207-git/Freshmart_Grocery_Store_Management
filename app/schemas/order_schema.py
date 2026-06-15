from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime



class ProductBasicSchema(BaseModel):

    id: int
    name: str
    image: Optional[str] = None

    class Config:
        from_attributes = True



class OrderItemResponseSchema(BaseModel):

    product_id: int
    quantity: int
    price: float

    product: Optional[
        ProductBasicSchema
    ] = None

    class Config:
        from_attributes = True



class OrderResponseSchema(BaseModel):

    id: int

    total_amount: float

    discount_amount: float

    final_amount: float

    order_status: str

    created_at: datetime

    items: List[
        OrderItemResponseSchema
    ]

    class Config:
        from_attributes = True



class UpdateOrderStatusSchema(BaseModel):

    order_status: str



class PlaceOrderSchema(BaseModel):

    coupon_code: Optional[str] = None
    redeem_points: int = 0
    delivery_slot_id: Optional[int] = None
