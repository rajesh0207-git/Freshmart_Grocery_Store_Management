from fastapi import APIRouter
from fastapi import Depends

from sqlalchemy.orm import Session

from app.core.database import get_db

from app.middleware.auth_middleware import (
    admin_required
)

from app.services.analytics_service import (
    get_dashboard_stats,
    get_order_statistics,
    get_product_sales_summary,
    get_inventory_report,
    get_low_stock_products,
    get_daily_sales,
    get_monthly_revenue,
    get_top_selling_products,
    get_customer_purchase_trends,
    get_inventory_movement_report
)

router = APIRouter(
    prefix="/api/admin/analytics",
    tags=["Admin Analytics"]
)


@router.get("/dashboard")
def dashboard_stats(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_dashboard_stats(db)


@router.get("/orders")
def order_statistics(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_order_statistics(db)


@router.get("/product-sales")
def product_sales(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_product_sales_summary(db)


@router.get("/inventory-report")
def inventory_report(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_inventory_report(db)


@router.get("/low-stock")
def low_stock_products(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_low_stock_products(db)


@router.get("/daily-sales")
def daily_sales(
    days: int = 30,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_daily_sales(db, days)


@router.get("/monthly-revenue")
def monthly_revenue(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_monthly_revenue(db)


@router.get("/top-products")
def top_products(
    limit: int = 10,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_top_selling_products(db, limit)


@router.get("/customer-trends")
def customer_trends(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_customer_purchase_trends(db)


@router.get("/inventory-movement")
def inventory_movement(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):

    return get_inventory_movement_report(db)