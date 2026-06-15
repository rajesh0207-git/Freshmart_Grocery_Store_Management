from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException
from fastapi import Query
from fastapi import File, UploadFile
import uuid
import os
import shutil

from sqlalchemy.orm import Session

from app.core.database import get_db

from app.schemas.product_schema import (
    ProductCreateSchema,
    ProductUpdateSchema,
    ProductResponseSchema
)

from app.services.product_service import (
    create_product,
    get_all_products,
    get_single_product,
    update_product,
    delete_product,
    search_products
)

from app.middleware.auth_middleware import (
    admin_required
)

router = APIRouter(
    prefix="/api/products",
    tags=["Products"]
)


@router.post(
    "/",
    response_model=ProductResponseSchema
)
def add_product(
    payload: ProductCreateSchema,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return create_product(
        db,
        payload
    )


@router.post(
    "/upload-image",
)
def upload_image(
    file: UploadFile = File(...),
    current_user = Depends(admin_required)
):
    # Ensure static directory exists
    upload_dir = "app/static/images/products"
    os.makedirs(upload_dir, exist_ok=True)
    
    # Generate unique filename
    file_ext = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(upload_dir, unique_filename)
    
    # Save the file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    return {
        "url": f"/static/images/products/{unique_filename}"
    }


@router.get(
    "/",
    response_model=list[ProductResponseSchema]
)
def products(
    db: Session = Depends(get_db)
):

    return get_all_products(db)


@router.get(
    "/search",
    response_model=list[ProductResponseSchema]
)
def search(
    search: str = Query(None),
    category_id: int = Query(None),
    min_price: float = Query(None),
    max_price: float = Query(None),
    min_rating: float = Query(None),
    in_stock: bool = Query(None),
    is_discounted: bool = Query(None),
    sort_by: str = Query(None),
    db: Session = Depends(get_db)
):

    return search_products(
        db=db,
        search=search,
        category_id=category_id,
        min_price=min_price,
        max_price=max_price,
        min_rating=min_rating,
        in_stock=in_stock,
        is_discounted=is_discounted,
        sort_by=sort_by
    )


@router.get(
    "/{product_id}",
    response_model=ProductResponseSchema
)
def single_product(
    product_id: int,
    db: Session = Depends(get_db)
):

    product = get_single_product(
        db,
        product_id
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return product


@router.put(
    "/{product_id}",
    response_model=ProductResponseSchema
)
def edit_product(
    product_id: int,
    payload: ProductUpdateSchema,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    product = update_product(
        db,
        product_id,
        payload
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return product


@router.delete("/{product_id}")
def remove_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    deleted = delete_product(
        db,
        product_id
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return {
        "message": "Product deleted successfully"
    }