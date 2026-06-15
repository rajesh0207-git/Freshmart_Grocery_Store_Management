import asyncio
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models.product import Product
from app.models.order import Order


def generate_ai_response(
    db: Session,
    user_id: int,
    message: str
) -> str:

    message = message.lower()

    # PRODUCT RECOMMENDATIONS
    if "healthy" in message:

        products = db.query(Product).filter(
            Product.stock_quantity > 0
        ).limit(5).all()

        names = [p.name for p in products]

        return f"Healthy product suggestions: {', '.join(names)}"

    # FRUITS
    if "fruit" in message:

        products = db.query(Product).filter(
            Product.name.ilike("%fruit%")
        ).all()

        if not products:
            return "No fruit products available."

        names = [p.name for p in products]

        return f"Available fruits: {', '.join(names)}"

    # ORDER STATUS
    if "order" in message:

        order = db.query(Order).filter(
            Order.user_id == user_id
        ).order_by(
            Order.created_at.desc()
        ).first()

        if not order:
            return "You have no recent orders."

        return (
            f"Your latest order status is "
            f"{order.order_status}"
        )

    # PRODUCT SEARCH
    products = db.query(Product).filter(
        or_(
            Product.name.ilike(f"%{message}%"),
            Product.description.ilike(f"%{message}%")
        )
    ).limit(5).all()

    if products:

        names = [p.name for p in products]

        return f"I found these products: {', '.join(names)}"

    return (
        "Sorry, I could not understand your request. "
        "Try asking about products, orders, or groceries."
    )

def process_ai_chat(
    db: Session,
    user_id: int,
    message: str
):
    return generate_ai_response(db, user_id, message)

async def stream_ai_chat(
    db: Session,
    user_id: int,
    message: str
):
    full_response = generate_ai_response(db, user_id, message)
    
    # Split by words to simulate typing, keep spaces
    words = full_response.split(' ')
    for i, word in enumerate(words):
        if i > 0:
            yield " " + word
        else:
            yield word
        await asyncio.sleep(0.05)  # Add a 50ms delay between words