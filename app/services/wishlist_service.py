from sqlalchemy.orm import Session, joinedload
from app.models.wishlist import Wishlist
from app.models.product import Product
from app.services.cart_service import add_to_cart

def get_user_wishlist(db: Session, user_id: int):
    return db.query(Wishlist).options(joinedload(Wishlist.product)).filter(Wishlist.user_id == user_id).all()

def add_to_wishlist(db: Session, user_id: int, product_id: int):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        return "PRODUCT_NOT_FOUND"

    existing_item = db.query(Wishlist).filter(
        Wishlist.user_id == user_id, 
        Wishlist.product_id == product_id
    ).first()

    if existing_item:
        return "ALREADY_EXISTS"

    wishlist_item = Wishlist(user_id=user_id, product_id=product_id)
    db.add(wishlist_item)
    db.commit()
    db.refresh(wishlist_item)
    
    # Reload with product joined
    return db.query(Wishlist).options(joinedload(Wishlist.product)).filter(Wishlist.id == wishlist_item.id).first()

def remove_from_wishlist(db: Session, user_id: int, product_id: int):
    item = db.query(Wishlist).filter(
        Wishlist.user_id == user_id,
        Wishlist.product_id == product_id
    ).first()

    if not item:
        return False

    db.delete(item)
    db.commit()
    return True

def move_wishlist_item_to_cart(db: Session, user_id: int, product_id: int):
    # Check if exists in wishlist
    item = db.query(Wishlist).filter(
        Wishlist.user_id == user_id,
        Wishlist.product_id == product_id
    ).first()

    if not item:
        return "NOT_FOUND"

    # Add to cart
    cart_result = add_to_cart(db, user_id, product_id, 1)
    
    if cart_result in ["PRODUCT_NOT_FOUND", "OUT_OF_STOCK"]:
        return cart_result

    # Remove from wishlist
    db.delete(item)
    db.commit()

    return "MOVED_TO_CART"
