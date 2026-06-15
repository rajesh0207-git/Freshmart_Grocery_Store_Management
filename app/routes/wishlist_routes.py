from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.middleware.auth_middleware import get_current_user
from app.schemas.wishlist_schema import WishlistCreateSchema, WishlistResponseSchema
from app.services.wishlist_service import (
    get_user_wishlist,
    add_to_wishlist,
    remove_from_wishlist,
    move_wishlist_item_to_cart
)

router = APIRouter(
    prefix="/api/wishlist",
    tags=["Wishlist"]
)

@router.get("/", response_model=list[WishlistResponseSchema])
def get_wishlist(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    return get_user_wishlist(db, current_user.id)

@router.post("/", response_model=WishlistResponseSchema)
def add_product_to_wishlist(
    payload: WishlistCreateSchema,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    result = add_to_wishlist(db, current_user.id, payload.product_id)
    
    if result == "PRODUCT_NOT_FOUND":
        raise HTTPException(status_code=404, detail="Product not found")
    if result == "ALREADY_EXISTS":
        raise HTTPException(status_code=400, detail="Product already in wishlist")
        
    return result

@router.delete("/{product_id}")
def remove_product_from_wishlist(
    product_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    success = remove_from_wishlist(db, current_user.id, product_id)
    if not success:
        raise HTTPException(status_code=404, detail="Product not in wishlist")
    
    return {"message": "Product removed from wishlist"}

@router.post("/{product_id}/move-to-cart")
def move_product_to_cart(
    product_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    result = move_wishlist_item_to_cart(db, current_user.id, product_id)
    
    if result == "NOT_FOUND":
        raise HTTPException(status_code=404, detail="Product not in wishlist")
    if result == "PRODUCT_NOT_FOUND":
        raise HTTPException(status_code=404, detail="Product no longer exists")
    if result == "OUT_OF_STOCK":
        raise HTTPException(status_code=400, detail="Product is out of stock")
        
    return {"message": "Product moved to cart successfully"}
