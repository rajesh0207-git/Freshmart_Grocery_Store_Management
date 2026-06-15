from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import Float
from sqlalchemy import String
from sqlalchemy import ForeignKey
from sqlalchemy import DateTime

from sqlalchemy.orm import relationship

from datetime import datetime
from sqlalchemy.orm import relationship
from app.core.database import Base


class Order(Base):

    __tablename__ = "orders"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id")
    )

    delivery_slot_id = Column(
        Integer,
        ForeignKey("delivery_slots.id"),
        nullable=True
    )

    total_amount = Column(
        Float,
        default=0
    )

    discount_amount = Column(
        Float,
        default=0
    )

    final_amount = Column(
        Float,
        default=0
    )

    order_status = Column(
        String(50),
        default="PENDING"
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    items = relationship(
        "OrderItem",
        back_populates="order",
        cascade="all, delete"
    )

    payment = relationship(
    "Payment",
    back_populates="order",
    uselist=False
)
    
    delivery = relationship(
    "Delivery",
    back_populates="order",
    uselist=False
)
    
    return_request = relationship(
    "ReturnRequest",
    back_populates="order",
    uselist=False,
    cascade="all, delete"
)

    delivery_slot = relationship(
        "DeliverySlot"
    )