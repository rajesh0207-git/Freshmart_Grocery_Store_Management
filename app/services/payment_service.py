import uuid
import random

from sqlalchemy.orm import Session

from app.models.payment import Payment
from app.models.order import Order

from app.services.delivery_service import (
    create_delivery
)

from app.services.notification_service import (
    create_notification
)


def generate_transaction_id():

    return str(uuid.uuid4())


def process_payment(
    db: Session,
    user_id: int,
    order_id: int,
    payment_method: str,
    delivery_address: str = "Customer Address"
):

    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == user_id
    ).first()

    if not order:
        return "ORDER_NOT_FOUND"

    existing_payment = db.query(Payment).filter(
        Payment.order_id == order.id
    ).first()

    if existing_payment:
        if existing_payment.payment_status == "SUCCESS":
            return "PAYMENT_ALREADY_EXISTS"
        else:
            payment = existing_payment
    else:
        payment = Payment(order_id=order.id)
        db.add(payment)

    transaction_id = generate_transaction_id()

    payment_status = random.choice([
        "SUCCESS",
        "FAILED"
    ])

    payment.payment_method = payment_method
    payment.payment_status = payment_status
    # Use final_amount (which includes discount) instead of total_amount (which is subtotal)
    payment.amount = order.final_amount
    payment.transaction_id = transaction_id

    # PAYMENT SUCCESS
    if payment_status == "SUCCESS":

        order.order_status = "CONFIRMED"

        # CREATE DELIVERY
        create_delivery(
            db,
            order.id,
            delivery_address
        )

        # SUCCESS NOTIFICATION
        create_notification(
            db,
            user_id,
            "Payment Successful",
            f"Payment completed for order #{order.id}.",
            "PAYMENT"
        )

    # PAYMENT FAILED
    else:

        order.order_status = "PENDING"

        # FAILED NOTIFICATION
        create_notification(
            db,
            user_id,
            "Payment Failed",
            f"Payment failed for order #{order.id}.",
            "PAYMENT"
        )

    db.commit()

    db.refresh(payment)

    return payment


def get_user_payments(
    db: Session,
    user_id: int
):

    return db.query(Payment).join(Order).filter(
        Order.user_id == user_id
    ).all()
def get_all_payments(db: Session):
    return db.query(Payment).all()

import os
import requests

def create_cashfree_order(db: Session, user_id: int, order_id: int):
    from app.models.user import User
    order = db.query(Order).filter(Order.id == order_id, Order.user_id == user_id).first()
    if not order:
        return {"error": "ORDER_NOT_FOUND"}

    # Fetch real user details to include in Cashfree order
    user = db.query(User).filter(User.id == user_id).first()
    customer_name = user.username if user else f"Customer {user_id}"
    customer_email = user.email if user else f"user{user_id}@freshmart.com"
    
    url = "https://sandbox.cashfree.com/pg/orders"
    headers = {
        "accept": "application/json",
        "content-type": "application/json",
        "x-api-version": "2023-08-01",
        "x-client-id": os.getenv("CASHFREE_CLIENT_ID"),
        "x-client-secret": os.getenv("CASHFREE_CLIENT_SECRET")
    }
    
    cf_order_id = f"freshmart_{order.id}_{user_id}"
    payload = {
        "order_amount": float(order.final_amount),
        "order_currency": "INR",
        "order_id": cf_order_id,
        "customer_details": {
            "customer_id": f"cust_{user_id}",
            "customer_name": customer_name,
            "customer_email": customer_email,
            "customer_phone": "9999999999"
        }
    }
    
    response = requests.post(url, json=payload, headers=headers)
    if response.status_code == 200:
        data = response.json()
        return {
            "payment_session_id": data.get("payment_session_id"),
            "cf_order_id": cf_order_id
        }
    elif response.status_code == 409:
        # Order already exists in Cashfree — fetch the existing session
        get_url = f"https://sandbox.cashfree.com/pg/orders/{cf_order_id}"
        get_resp = requests.get(get_url, headers=headers)
        if get_resp.status_code == 200:
            data = get_resp.json()
            return {
                "payment_session_id": data.get("payment_session_id"),
                "cf_order_id": cf_order_id
            }
    return {"error": response.text}

def verify_cashfree_payment(db: Session, user_id: int, order_id: int):
    order = db.query(Order).filter(Order.id == order_id, Order.user_id == user_id).first()
    if not order:
        return "ORDER_NOT_FOUND"

    cf_order_id = f"freshmart_{order.id}_{user_id}"
    url = f"https://sandbox.cashfree.com/pg/orders/{cf_order_id}/payments"
    headers = {
        "accept": "application/json",
        "x-api-version": "2023-08-01",
        "x-client-id": os.getenv("CASHFREE_CLIENT_ID"),
        "x-client-secret": os.getenv("CASHFREE_CLIENT_SECRET")
    }
    
    response = requests.get(url, headers=headers)
    
    payment_status = "FAILED"
    transaction_id = generate_transaction_id()
    
    # Cashfree statuses that mean a successful capture: SUCCESS or CHARGED
    SUCCESS_STATUSES = {"SUCCESS", "CHARGED"}

    if response.status_code == 200:
        payments = response.json()
        if isinstance(payments, list):
            for p in payments:
                if p.get("payment_status") in SUCCESS_STATUSES:
                    payment_status = "SUCCESS"
                    transaction_id = str(p.get("cf_payment_id", transaction_id))
                    break
        elif isinstance(payments, dict):
            # Sometimes Cashfree returns a single object
            if payments.get("payment_status") in SUCCESS_STATUSES:
                payment_status = "SUCCESS"
                transaction_id = str(payments.get("cf_payment_id", transaction_id))
    
    existing_payment = db.query(Payment).filter(Payment.order_id == order.id).first()
    if existing_payment:
        if existing_payment.payment_status == "SUCCESS":
            return "PAYMENT_ALREADY_EXISTS"
        else:
            payment = existing_payment
    else:
        payment = Payment(order_id=order.id)
        db.add(payment)
        
    payment.payment_method = "CASHFREE"
    payment.payment_status = payment_status
    payment.amount = order.final_amount
    payment.transaction_id = transaction_id
    
    if payment_status == "SUCCESS":
        order.order_status = "CONFIRMED"
        create_delivery(db, order.id, "Customer Address")
        create_notification(db, user_id, "Payment Successful", f"Payment completed for order #{order.id}.", "PAYMENT")
    else:
        order.order_status = "PENDING"
        
    db.commit()
    db.refresh(payment)
    return payment