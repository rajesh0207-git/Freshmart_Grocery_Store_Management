from pydantic import BaseModel
from datetime import datetime


class NotificationResponseSchema(BaseModel):

    id: int
    user_id: int
    order_id: int | None = None
    title: str
    message: str
    type: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True
