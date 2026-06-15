from sqlalchemy.orm import Session

from app.models.notification import Notification


# ─────────────────────────────────────────────
# Order-lifecycle notification messages
# ─────────────────────────────────────────────
ORDER_NOTIFICATION_MESSAGES = {
    "CONFIRMED": {
        "title": "Order Confirmed ✅",
        "message": "Your order #{order_id} has been confirmed and is being prepared.",
    },
    "PACKED": {
        "title": "Order Packed 📦",
        "message": "Great news! Your order #{order_id} has been packed and is ready for pickup.",
    },
    "OUT_FOR_DELIVERY": {
        "title": "Out for Delivery 🚚",
        "message": "Your order #{order_id} is on its way! Our delivery partner is heading to you.",
    },
    "DELIVERED": {
        "title": "Order Delivered 🎉",
        "message": "Your order #{order_id} has been delivered successfully. Enjoy your groceries!",
    },
    "SHIPPED": {
        "title": "Order Shipped 🚚",
        "message": "Your order #{order_id} has been shipped and is on its way!",
    },
    "RETURN_PENDING": {
        "title": "Return Requested 🔄",
        "message": "Your return request for order #{order_id} is being processed.",
    },
    "RETURN_APPROVED": {
        "title": "Return Approved ✅",
        "message": "Your return for order #{order_id} has been approved.",
    },
    "RETURN_COMPLETED": {
        "title": "Return Completed 💰",
        "message": "Your return for order #{order_id} is complete. Refund issued.",
    },
    "CANCELLED": {
        "title": "Order Cancelled ❌",
        "message": "Your order #{order_id} has been cancelled. Contact support if you need help.",
    },
}


def create_notification(
    db: Session,
    user_id: int,
    title: str,
    message: str,
    notification_type: str = "SYSTEM",
    push: bool = True,
    order_id: int = None
):
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=notification_type,
        order_id=order_id
    )

    db.add(notification)
    db.commit()
    db.refresh(notification)

    # Push via SSE if enabled (import here to avoid circular imports)
    if push:
        try:
            from app.routes.notification_routes import push_notification_to_user
            push_notification_to_user(user_id, {
                "type": "notification",
                "id": notification.id,
                "title": notification.title,
                "message": notification.message,
                "notification_type": notification.type,
                "is_read": notification.is_read,
                "created_at": notification.created_at.isoformat(),
                "order_id": notification.order_id,
            })
        except Exception:
            pass  # SSE push is best-effort

    return notification


def create_order_notification(
    db: Session,
    user_id: int,
    order_id: int,
    status: str
):
    """Create a notification for an order lifecycle event."""
    template = ORDER_NOTIFICATION_MESSAGES.get(status)
    if not template:
        return None

    title = template["title"]
    message = template["message"].format(order_id=order_id)

    return create_notification(
        db=db,
        user_id=user_id,
        title=title,
        message=message,
        notification_type="ORDER",
        order_id=order_id,
    )

DELIVERY_NOTIFICATION_MESSAGES = {
    "PROCESSING": {
        "title": "Delivery Processing 📋",
        "message": "Your delivery for order #{order_id} is being processed.",
    },
    "SHIPPED": {
        "title": "Order Shipped 🚚",
        "message": "Your order #{order_id} has been shipped and is on its way!",
    },
    "OUT_FOR_DELIVERY": {
        "title": "Out for Delivery 📍",
        "message": "Almost there! Your order #{order_id} is out for delivery.",
    },
    "DELIVERED": {
        "title": "Delivered Successfully 🎉",
        "message": "Your order #{order_id} has been delivered. Enjoy your groceries!",
    },
}

def create_delivery_notification(
    db: Session,
    user_id: int,
    order_id: int,
    status: str
):
    template = DELIVERY_NOTIFICATION_MESSAGES.get(status)
    if not template:
        return None

    title = template["title"]
    message = template["message"].format(order_id=order_id)

    return create_notification(
        db=db,
        user_id=user_id,
        title=title,
        message=message,
        notification_type="DELIVERY",
        order_id=order_id,
    )


def get_user_notifications(db: Session, user_id: int):
    return db.query(Notification).filter(
        Notification.user_id == user_id
    ).order_by(
        Notification.created_at.desc()
    ).all()


def get_unread_count(db: Session, user_id: int) -> int:
    return db.query(Notification).filter(
        Notification.user_id == user_id,
        Notification.is_read == False
    ).count()


def mark_notification_as_read(
    db: Session,
    notification_id: int,
    user_id: int
):
    notification = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == user_id
    ).first()

    if not notification:
        return None

    notification.is_read = True
    db.commit()
    db.refresh(notification)
    return notification


def mark_all_notifications_as_read(db: Session, user_id: int):
    notifications = db.query(Notification).filter(
        Notification.user_id == user_id,
        Notification.is_read == False
    ).all()

    for notification in notifications:
        notification.is_read = True

    db.commit()
    return True


def delete_notification(
    db: Session,
    notification_id: int,
    user_id: int
):
    notification = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == user_id
    ).first()

    if not notification:
        return False

    db.delete(notification)
    db.commit()
    return True