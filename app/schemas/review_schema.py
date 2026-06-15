from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class ReviewCreateSchema(BaseModel):

    rating: int
    review_text: Optional[str] = None


class ReviewUpdateSchema(BaseModel):

    rating: Optional[int] = None
    review_text: Optional[str] = None


class UserBasicSchema(BaseModel):
    username: str

    class Config:
        from_attributes = True


class ReviewResponseSchema(BaseModel):

    id: int
    user_id: int
    product_id: int
    rating: int
    review_text: Optional[str]
    created_at: datetime
    user: Optional[UserBasicSchema] = None

    class Config:
        from_attributes = True
