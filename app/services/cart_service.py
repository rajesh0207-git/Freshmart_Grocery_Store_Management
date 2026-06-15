from sqlalchemy.orm import Session

from app.models.cart import Cart
from app.models.cart_item import CartItem
from app.models.product import Product


def get_or_create_cart(
    db: Session,
    user_id: int
):

    cart = db.query(Cart).filter(
        Cart.user_id == user_id
    ).first()

    if not cart:

        cart = Cart(
            user_id=user_id
        )

        db.add(cart)
        db.commit()
        db.refresh(cart)

    return cart


def add_to_cart(
    db: Session,
    user_id: int,
    product_id: int,
    quantity: int
):

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        return "PRODUCT_NOT_FOUND"

    if product.stock_quantity < quantity:
        return "OUT_OF_STOCK"

    cart = get_or_create_cart(
        db,
        user_id
    )

    existing_item = db.query(CartItem).filter(
        CartItem.cart_id == cart.id,
        CartItem.product_id == product_id
    ).first()

    if existing_item:

        existing_item.quantity += quantity

        if existing_item.quantity > product.stock_quantity:
            return "OUT_OF_STOCK"

    else:

        new_item = CartItem(
            cart_id=cart.id,
            product_id=product_id,
            quantity=quantity
        )

        db.add(new_item)

    db.commit()

    return cart


def get_cart(
    db: Session,
    user_id: int
):

    return db.query(Cart).filter(
        Cart.user_id == user_id
    ).first()


def update_cart_item(
    db: Session,
    user_id: int,
    item_id: int,
    quantity: int
):

    cart = get_cart(db, user_id)

    if not cart:
        return None

    item = db.query(CartItem).filter(
        CartItem.id == item_id,
        CartItem.cart_id == cart.id
    ).first()

    if not item:
        return None

    product = db.query(Product).filter(
        Product.id == item.product_id
    ).first()

    if quantity > product.stock_quantity:
        return "OUT_OF_STOCK"

    item.quantity = quantity

    db.commit()
    db.refresh(item)

    return item


def remove_cart_item(
    db: Session,
    user_id: int,
    item_id: int
):

    cart = get_cart(db, user_id)

    if not cart:
        return False

    item = db.query(CartItem).filter(
        CartItem.id == item_id,
        CartItem.cart_id == cart.id
    ).first()

    if not item:
        return False

    db.delete(item)
    db.commit()

    return True


def calculate_cart_total(cart):

    total = 0

    items_data = []

    for item in cart.items:

        subtotal = (
            item.product.price * item.quantity
        )

        total += subtotal

        items_data.append({
            "item_id": item.id,
            "product_id": item.product.id,
            "product_name": item.product.name,
            "price": item.product.price,
            "quantity": item.quantity,
            "subtotal": subtotal,
            "image": item.product.image
        })

    return {
        "cart_id": cart.id,
        "items": items_data,
        "total_amount": total
    }