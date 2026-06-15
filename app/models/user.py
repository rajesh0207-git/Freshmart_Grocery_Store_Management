from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import DateTime

from datetime import datetime

from app.core.database import Base
from sqlalchemy.orm import relationship

class User(Base):

    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    username = Column(
        String(100),
        nullable=False
    )

    email = Column(
        String(255),
        unique=True,
        nullable=False
    )

    hashed_password = Column(
        String(255),
        nullable=False
    )

    role = Column(
        String(20),
        default="CUSTOMER"
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    cart = relationship(
    "Cart",
    backref="user",
    uselist=False
)
    
    orders = relationship(
    "Order",
    backref="user"
)

    reviews = relationship(
    "Review",
    back_populates="user",
    cascade="all, delete"
)
    
    notifications = relationship(
    "Notification",
    back_populates="user",
    cascade="all, delete"
)
    
    rewards = relationship(
    "Reward",
    back_populates="user",
    cascade="all, delete"
)
    
    return_requests = relationship(
    "ReturnRequest",
    back_populates="user",
    cascade="all, delete"
)