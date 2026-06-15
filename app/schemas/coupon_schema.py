from pydantic import BaseModel
from datetime import datetime


class CouponCreateSchema(BaseModel):

    coupon_code: str
    discount_type: str
    discount_value: float
    minimum_order_amount: float
    expiry_date: datetime
    usage_limit: int


class CouponResponseSchema(BaseModel):

    id: int
    coupon_code: str
    discount_type: str
    discount_value: float
    minimum_order_amount: float
    expiry_date: datetime
    usage_limit: int
    used_count: int
    is_active: bool

    class Config:

        from_attributes = True


class ApplyCouponSchema(BaseModel):

    coupon_code: str
    total_amount: float
