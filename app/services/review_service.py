from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.review import Review
from app.models.product import Product


def create_review(
    db: Session,
    user_id: int,
    product_id: int,
    rating: int,
    review_text: str
):

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        return "PRODUCT_NOT_FOUND"

    existing_review = db.query(Review).filter(
        Review.user_id == user_id,
        Review.product_id == product_id
    ).first()

    if existing_review:
        return "REVIEW_ALREADY_EXISTS"

    review = Review(
        user_id=user_id,
        product_id=product_id,
        rating=rating,
        review_text=review_text
    )

    db.add(review)

    db.commit()

    db.refresh(review)

    return review


def get_product_reviews(
    db: Session,
    product_id: int
):

    return db.query(Review).filter(
        Review.product_id == product_id
    ).order_by(
        Review.created_at.desc()
    ).all()


def get_user_reviews(
    db: Session,
    user_id: int
):

    return db.query(Review).filter(
        Review.user_id == user_id
    ).all()


def update_review(
    db: Session,
    review_id: int,
    user_id: int,
    rating: int = None,
    review_text: str = None
):

    review = db.query(Review).filter(
        Review.id == review_id,
        Review.user_id == user_id
    ).first()

    if not review:
        return None

    if rating is not None:
        review.rating = rating

    if review_text is not None:
        review.review_text = review_text

    db.commit()

    db.refresh(review)

    return review


def delete_review(
    db: Session,
    review_id: int,
    user_id: int
):

    review = db.query(Review).filter(
        Review.id == review_id,
        Review.user_id == user_id
    ).first()

    if not review:
        return False

    db.delete(review)

    db.commit()

    return True


def calculate_average_rating(
    db: Session,
    product_id: int
):

    avg_rating = db.query(
        func.avg(Review.rating)
    ).filter(
        Review.product_id == product_id
    ).scalar()

    if not avg_rating:
        return 0

    return round(avg_rating, 1)