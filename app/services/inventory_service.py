from sqlalchemy.orm import Session

from app.models.inventory import Inventory
from app.models.product import Product

from app.services.notification_service import (
    create_notification
)


LOW_STOCK_LIMIT = 5


def create_inventory(
    db: Session,
    product_id: int,
    stock: int
):

    inventory = Inventory(
        product_id=product_id,
        available_stock=stock
    )

    db.add(inventory)

    db.commit()

    db.refresh(inventory)

    return inventory


def get_all_inventory(db: Session):

    return db.query(Inventory).all()


def get_single_inventory(
    db: Session,
    product_id: int
):

    return db.query(Inventory).filter(
        Inventory.product_id == product_id
    ).first()


def update_inventory(
    db: Session,
    product_id: int,
    stock: int
):

    inventory = db.query(Inventory).filter(
        Inventory.product_id == product_id
    ).first()

    if not inventory:
        return None

    inventory.available_stock = stock

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if product:
        product.stock_quantity = stock

    db.commit()

    db.refresh(inventory)

    return inventory


def reduce_stock(
    db: Session,
    product_id: int,
    quantity: int
):

    inventory = db.query(Inventory).filter(
        Inventory.product_id == product_id
    ).first()

    if not inventory:
        return "INVENTORY_NOT_FOUND"

    if inventory.available_stock < quantity:
        return "OUT_OF_STOCK"

    inventory.available_stock -= quantity

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if product:
        product.stock_quantity = inventory.available_stock

    db.commit()

    # LOW STOCK ALERT
    if inventory.available_stock <= LOW_STOCK_LIMIT:

        create_notification(
            db,
            1,
            "Low Stock Alert",
            f"{product.name} stock is running low.",
            "INVENTORY"
        )

    return inventory


def get_low_stock_products(db: Session):

    return db.query(Inventory).filter(
        Inventory.available_stock <= LOW_STOCK_LIMIT
    ).all()