from sqlalchemy.orm import Session

from app.models.category import Category

from app.schemas.category_schema import (
    CategoryCreateSchema
)


def create_category(
    db: Session,
    payload: CategoryCreateSchema
):

    existing = db.query(Category).filter(
        Category.category_name == payload.category_name
    ).first()

    if existing:
        return None

    category = Category(
        category_name=payload.category_name
    )

    db.add(category)
    db.commit()
    db.refresh(category)

    return category


def get_all_categories(db: Session):

    return db.query(Category).all()