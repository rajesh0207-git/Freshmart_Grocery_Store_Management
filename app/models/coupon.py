from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Boolean,
    DateTime
)

from datetime import datetime

from app.core.database import Base


class Coupon(Base):

    __tablename__ = "coupons"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    coupon_code = Column(
        String(100),
        unique=True,
        nullable=False
    )

    discount_type = Column(
        String(50)
    )  # PERCENTAGE / FIXED

    discount_value = Column(
        Float,
        nullable=False
    )

    minimum_order_amount = Column(
        Float,
        default=0
    )

    expiry_date = Column(
        DateTime,
        nullable=False
    )

    usage_limit = Column(
        Integer,
        default=1
    )

    used_count = Column(
        Integer,
        default=0
    )

    is_active = Column(
        Boolean,
        default=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )