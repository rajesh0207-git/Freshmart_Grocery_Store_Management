from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import Float
from sqlalchemy import Boolean
from sqlalchemy import DateTime
from sqlalchemy import ForeignKey
from sqlalchemy import Text

from sqlalchemy.orm import relationship

from datetime import datetime

from app.core.database import Base


class Product(Base):

    __tablename__ = "products"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    name = Column(
        String(255),
        nullable=False
    )

    description = Column(
        Text,
        nullable=True
    )

    category_id = Column(
        Integer,
        ForeignKey("categories.id")
    )

    price = Column(
        Float,
        nullable=False
    )

    stock_quantity = Column(
        Integer,
        default=0
    )

    image = Column(
        String(500),
        nullable=True
    )

    brand = Column(
        String(255),
        nullable=True
    )

    is_discounted = Column(
        Boolean,
        default=False
    )

    discount_percent = Column(
        Float,
        default=0
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    category = relationship(
        "Category",
        back_populates="products"
    )

    cart_items = relationship(
    "CartItem",
    back_populates="product"
)
    
    order_items = relationship(
    "OrderItem",
    back_populates="product"
)
    
    inventory = relationship(
    "Inventory",
    back_populates="product",
    uselist=False
)
    
    reviews = relationship(
    "Review",
    back_populates="product",
    cascade="all, delete"
)