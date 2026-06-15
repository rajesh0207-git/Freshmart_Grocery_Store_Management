from sqlalchemy.orm import Session
from sqlalchemy import or_, func

from app.models.product import Product
from app.models.category import Category
from app.models.review import Review

from app.schemas.product_schema import (
    ProductCreateSchema,
    ProductUpdateSchema
)

from app.services.inventory_service import (
    create_inventory,
    update_inventory
)


def create_product(
    db: Session,
    payload: ProductCreateSchema
):

    product = Product(
        name=payload.name,
        description=payload.description,
        category_id=payload.category_id,
        price=payload.price,
        stock_quantity=payload.stock_quantity,
        image=payload.image,
        brand=payload.brand,
        is_discounted=payload.is_discounted,
        discount_percent=payload.discount_percent
    )

    db.add(product)

    db.commit()

    db.refresh(product)

    # CREATE INVENTORY RECORD
    create_inventory(
        db,
        product.id,
        payload.stock_quantity
    )

    return product


def get_all_products(db: Session):

    return db.query(Product).all()


def get_single_product(
    db: Session,
    product_id: int
):

    return db.query(Product).filter(
        Product.id == product_id
    ).first()


def update_product(
    db: Session,
    product_id: int,
    payload: ProductUpdateSchema
):

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        return None

    update_data = payload.dict(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(product, key, value)

    db.commit()

    # SYNC INVENTORY IF STOCK UPDATED
    if "stock_quantity" in update_data:

        update_inventory(
            db,
            product.id,
            update_data["stock_quantity"]
        )

    db.refresh(product)

    return product


def delete_product(
    db: Session,
    product_id: int
):

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        return False

    db.delete(product)

    db.commit()

    return True


def search_products(
    db: Session,
    search: str = None,
    category_id: int = None,
    min_price: float = None,
    max_price: float = None,
    min_rating: float = None,
    in_stock: bool = None,
    is_discounted: bool = None,
    sort_by: str = None
):

    query = db.query(Product)

    if search:
        search_filter = f"%{search}%"
        # Join category to search in Category.category_name as well
        query = query.join(Product.category, isouter=True).filter(
            or_(
                Product.name.ilike(search_filter),
                Product.description.ilike(search_filter),
                Product.brand.ilike(search_filter),
                Category.category_name.ilike(search_filter)
            )
        )

    if category_id:
        query = query.filter(Product.category_id == category_id)

    if min_price is not None:
        query = query.filter(Product.price >= min_price)

    if max_price is not None:
        query = query.filter(Product.price <= max_price)

    if is_discounted is not None:
        if is_discounted:
            query = query.filter(Product.is_discounted == True)
        else:
            query = query.filter(Product.is_discounted == False)

    if in_stock is not None and in_stock:
        query = query.filter(Product.stock_quantity > 0)

    # Compute average rating subquery when rating filter or sort is needed
    rating_sub = None
    if min_rating is not None or sort_by == 'rating_desc':
        rating_sub = db.query(
            Review.product_id,
            func.avg(Review.rating).label('avg_rating')
        ).group_by(Review.product_id).subquery()

        # Always use outerjoin so products with NO reviews are still included
        query = query.outerjoin(rating_sub, Product.id == rating_sub.c.product_id)

    # Filter: treat NULL avg_rating (no reviews) as 0 via COALESCE
    if min_rating is not None:
        query = query.filter(
            func.coalesce(rating_sub.c.avg_rating, 0) >= min_rating
        )

    if sort_by:
        if sort_by == 'price_asc':
            query = query.order_by(Product.price.asc())
        elif sort_by == 'price_desc':
            query = query.order_by(Product.price.desc())
        elif sort_by == 'newest':
            query = query.order_by(Product.created_at.desc())
        elif sort_by == 'rating_desc':
            # rating_sub already joined above if sort_by == 'rating_desc'
            if rating_sub is None:
                rating_sub = db.query(
                    Review.product_id,
                    func.avg(Review.rating).label('avg_rating')
                ).group_by(Review.product_id).subquery()
                query = query.outerjoin(rating_sub, Product.id == rating_sub.c.product_id)
            query = query.order_by(func.coalesce(rating_sub.c.avg_rating, 0).desc())
    else:
        query = query.order_by(Product.id.desc())

    return query.all()