from sqlalchemy.orm import Session

from app.models.delivery import Delivery
from app.models.order import Order

from app.services.notification_service import (
    create_notification,
    create_delivery_notification
)


DELIVERY_ESTIMATE = "30-45 Minutes"


def create_delivery(
    db: Session,
    order_id: int,
    delivery_address: str
):

    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        return "ORDER_NOT_FOUND"

    existing_delivery = db.query(Delivery).filter(
        Delivery.order_id == order_id
    ).first()

    if existing_delivery:
        return "DELIVERY_ALREADY_EXISTS"

    delivery = Delivery(
        order_id=order_id,
        delivery_address=delivery_address,
        delivery_status="PROCESSING",
        estimated_time=DELIVERY_ESTIMATE
    )

    db.add(delivery)

    db.commit()

    db.refresh(delivery)

    return delivery


def get_user_deliveries(
    db: Session,
    user_id: int
):

    return db.query(Delivery).join(Order).filter(
        Order.user_id == user_id
    ).all()


def get_single_delivery(
    db: Session,
    delivery_id: int,
    user_id: int
):

    return db.query(Delivery).join(Order).filter(
        Delivery.id == delivery_id,
        Order.user_id == user_id
    ).first()


def get_all_deliveries(db: Session):

    return db.query(Delivery).all()


def update_delivery_status(
    db: Session,
    delivery_id: int,
    status: str
):

    delivery = db.query(Delivery).filter(
        Delivery.id == delivery_id
    ).first()

    if not delivery:
        return None

    delivery.delivery_status = status

    db.commit()

    db.refresh(delivery)

    # Rich delivery lifecycle notification
    create_delivery_notification(
        db,
        delivery.order.user_id,
        delivery.order_id,
        status
    )

    return delivery