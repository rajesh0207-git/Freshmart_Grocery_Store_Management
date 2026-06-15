from sqlalchemy.orm import Session, joinedload

from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.cart import Cart
from app.models.cart_item import CartItem
from app.models.product import Product
from app.models.coupon import Coupon

from app.services.inventory_service import (
    reduce_stock
)

from app.services.notification_service import (
    create_notification
)

from app.services.reward_service import (
    get_user_points_balance,
    add_reward_points,
    use_reward_points
)


def place_order(
    db: Session,
    user_id: int,
    coupon_code: str = None,
    redeem_points: int = 0,
    delivery_slot_id: int = None
):

    from app.services.delivery_slot_service import book_delivery_slot

    cart = db.query(Cart).filter(
        Cart.user_id == user_id
    ).first()

    if not cart:
        return "EMPTY_CART"

    if not cart.items:
        return "EMPTY_CART"

    subtotal_amount = 0

    order = Order(
        user_id=user_id,
        order_status="PENDING",
        discount_amount=0,
        final_amount=0,
        delivery_slot_id=delivery_slot_id
    )

    if delivery_slot_id:
        slot = book_delivery_slot(db, delivery_slot_id)
        if not slot:
            return "SLOT_UNAVAILABLE"

    db.add(order)

    db.commit()

    db.refresh(order)

    # =========================
    # PROCESS CART ITEMS
    # =========================
    for item in cart.items:

        product = db.query(Product).filter(
            Product.id == item.product_id
        ).first()

        if not product:
            return "PRODUCT_NOT_FOUND"

        # INVENTORY CHECK
        stock_result = reduce_stock(
            db,
            product.id,
            item.quantity
        )

        if stock_result == "OUT_OF_STOCK":
            return "OUT_OF_STOCK"

        if stock_result == "INVENTORY_NOT_FOUND":
            return "INVENTORY_NOT_FOUND"

        item_total = (
            product.price * item.quantity
        )

        subtotal_amount += item_total

        order_item = OrderItem(
            order_id=order.id,
            product_id=product.id,
            quantity=item.quantity,
            price=product.price
        )

        db.add(order_item)

    # =========================
    # APPLY COUPON
    # =========================
    discount_amount = 0

    if coupon_code:

        coupon = db.query(Coupon).filter(
            Coupon.coupon_code == coupon_code,
            Coupon.is_active == True
        ).first()

        if coupon:

            if subtotal_amount >= coupon.minimum_order_amount:

                if coupon.discount_type == "PERCENTAGE":

                    discount_amount = (
                        subtotal_amount *
                        coupon.discount_value
                    ) / 100

                elif coupon.discount_type == "FIXED":

                    discount_amount = (
                        coupon.discount_value
                    )

                # LIMIT DISCOUNT
                if discount_amount > subtotal_amount:
                    discount_amount = subtotal_amount

                # UPDATE USAGE
                coupon.used_count += 1

                if coupon.used_count >= coupon.usage_limit:
                    coupon.is_active = False

    final_amount = subtotal_amount - discount_amount

    # =========================
    # REDEEM POINTS
    # =========================
    points_used_actual = 0
    if redeem_points > 0:
        current_balance = get_user_points_balance(db, user_id)
        points_to_use = min(redeem_points, current_balance)
        
        # 1 point = 1 unit of currency. Cap it at final_amount
        if points_to_use > final_amount:
            points_to_use = int(final_amount)
            
        if points_to_use > 0:
            final_amount -= points_to_use
            points_used_actual = points_to_use

    # =========================
    # UPDATE ORDER
    # =========================
    order.total_amount = subtotal_amount
    order.discount_amount = discount_amount + points_used_actual
    order.final_amount = final_amount

    # =========================
    # CLEAR CART
    # =========================
    db.query(CartItem).filter(
        CartItem.cart_id == cart.id
    ).delete()

    db.commit()

    db.refresh(order)

    # =========================
    # REWARD POINTS TRANSACTIONS
    # =========================
    if points_used_actual > 0:
        use_reward_points(db, user_id, points_used_actual, f"Redeemed on order #{order.id}")
    
    points_earned = int(final_amount // 10)
    if points_earned == 0 and final_amount > 0:
        points_earned = 1
        
    if points_earned > 0:
        add_reward_points(db, user_id, points_earned, f"Earned on order #{order.id}")

    # =========================
    # CREATE NOTIFICATION
    # =========================
    create_notification(
        db,
        user_id,
        "Order Placed",
        f"Your order #{order.id} has been placed successfully.",
        "ORDER"
    )

    return order


def get_user_orders(
    db: Session,
    user_id: int
):

    return db.query(Order).options(
        joinedload(Order.items).joinedload(
            OrderItem.product
        )
    ).filter(
        Order.user_id == user_id
    ).order_by(
        Order.created_at.desc()
    ).all()


def get_single_order(
    db: Session,
    order_id: int,
    user_id: int
):

    return db.query(Order).options(
        joinedload(Order.items).joinedload(
            OrderItem.product
        )
    ).filter(
        Order.id == order_id,
        Order.user_id == user_id
    ).first()


def get_all_orders(db: Session):

    return db.query(Order).options(
        joinedload(Order.items).joinedload(
            OrderItem.product
        )
    ).order_by(
        Order.created_at.desc()
    ).all()


def update_order_status(
    db: Session,
    order_id: int,
    status: str
):

    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        return None

    order.order_status = status

    db.commit()

    db.refresh(order)

    # Trigger order lifecycle notification
    from app.services.notification_service import create_order_notification
    create_order_notification(db, order.user_id, order.id, status)

    return order

def cancel_order(
    db: Session,
    order_id: int,
    user_id: int
):
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == user_id
    ).first()

    if not order:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Order not found")

    if order.order_status not in ["PENDING", "CONFIRMED"]:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Only pending or confirmed orders can be cancelled")

    order.order_status = "CANCELLED"
    db.commit()
    db.refresh(order)

    # Trigger cancellation notification
    from app.services.notification_service import create_order_notification
    create_order_notification(db, user_id, order.id, "CANCELLED")

    return order