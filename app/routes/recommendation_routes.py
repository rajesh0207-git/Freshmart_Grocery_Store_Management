from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.product_schema import ProductResponseSchema
from app.services.recommendation_service import (
    get_popular_products,
    get_frequently_bought_together,
    get_personalized_recommendations
)
from app.middleware.auth_middleware import get_current_user

router = APIRouter(
    prefix="/api/recommendations",
    tags=["Recommendations"]
)

@router.get("/popular", response_model=list[ProductResponseSchema])
def popular_products(limit: int = 8, db: Session = Depends(get_db)):
    return get_popular_products(db, limit)

@router.get("/frequently-bought-together/{product_id}", response_model=list[ProductResponseSchema])
def frequently_bought_together(product_id: int, limit: int = 4, db: Session = Depends(get_db)):
    return get_frequently_bought_together(db, product_id, limit)

@router.get("/personalized", response_model=list[ProductResponseSchema])
def personalized_recommendations(
    limit: int = 8, 
    db: Session = Depends(get_db), 
    current_user = Depends(get_current_user)
):
    return get_personalized_recommendations(db, current_user.id, limit)
