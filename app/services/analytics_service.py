from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.user import User
from app.models.product import Product
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.payment import Payment
from app.models.inventory import Inventory


def get_dashboard_stats(db: Session):

    total_users = db.query(User).count()

    total_products = db.query(Product).count()

    total_orders = db.query(Order).count()

    total_revenue = db.query(
        func.sum(Payment.amount)
    ).filter(
        Payment.payment_status == "SUCCESS"
    ).scalar()

    if not total_revenue:
        total_revenue = 0

    return {
        "total_users": total_users,
        "total_products": total_products,
        "total_orders": total_orders,
        "total_revenue": total_revenue
    }


def get_order_statistics(db: Session):

    pending_orders = db.query(Order).filter(
        Order.order_status == "PENDING"
    ).count()

    confirmed_orders = db.query(Order).filter(
        Order.order_status == "CONFIRMED"
    ).count()

    delivered_orders = db.query(Order).filter(
        Order.order_status == "DELIVERED"
    ).count()

    cancelled_orders = db.query(Order).filter(
        Order.order_status == "CANCELLED"
    ).count()

    return {
        "pending_orders": pending_orders,
        "confirmed_orders": confirmed_orders,
        "delivered_orders": delivered_orders,
        "cancelled_orders": cancelled_orders
    }


def get_product_sales_summary(db: Session):

    sales = db.query(
        Product.name,
        func.sum(OrderItem.quantity)
    ).join(
        OrderItem,
        Product.id == OrderItem.product_id
    ).group_by(
        Product.name
    ).all()

    result = []

    for item in sales:

        result.append({
            "product_name": item[0],
            "total_quantity": item[1]
        })

    return result


def get_inventory_report(db: Session):

    inventory = db.query(
        Product.name,
        Inventory.available_stock
    ).join(
        Inventory,
        Product.id == Inventory.product_id
    ).all()

    result = []

    for item in inventory:

        result.append({
            "product_name": item[0],
            "available_stock": item[1]
        })

    return result


def get_low_stock_products(db: Session):

    inventory = db.query(
        Product.name,
        Inventory.available_stock
    ).join(
        Inventory,
        Product.id == Inventory.product_id
    ).filter(
        Inventory.available_stock <= 5
    ).all()

    result = []

    for item in inventory:

        result.append({
            "product_name": item[0],
            "available_stock": item[1]
        })

    return result

def get_daily_sales(db: Session, days: int = 30):
    from datetime import datetime, timedelta
    start_date = datetime.utcnow() - timedelta(days=days)
    
    sales = db.query(
        func.date(Order.created_at).label("date"),
        func.sum(Order.final_amount).label("revenue"),
        func.count(Order.id).label("orders")
    ).filter(
        Order.created_at >= start_date,
        Order.order_status != "CANCELLED"
    ).group_by(
        func.date(Order.created_at)
    ).order_by(
        func.date(Order.created_at)
    ).all()
    
    result = []
    for item in sales:
        result.append({
            "date": str(item.date),
            "revenue": float(item.revenue or 0),
            "orders": int(item.orders or 0)
        })
    return result

def get_monthly_revenue(db: Session):
    from sqlalchemy import extract
    sales = db.query(
        extract('year', Order.created_at).label('year'),
        extract('month', Order.created_at).label('month'),
        func.sum(Order.final_amount).label("revenue")
    ).filter(
        Order.order_status != "CANCELLED"
    ).group_by(
        extract('year', Order.created_at),
        extract('month', Order.created_at)
    ).order_by(
        extract('year', Order.created_at),
        extract('month', Order.created_at)
    ).all()
    
    result = []
    for item in sales:
        month_str = f"{int(item.year)}-{int(item.month):02d}"
        result.append({
            "month": month_str,
            "revenue": float(item.revenue or 0)
        })
    return result

def get_top_selling_products(db: Session, limit: int = 10):
    sales = db.query(
        Product.name,
        func.sum(OrderItem.quantity).label("total_quantity"),
        func.sum(OrderItem.quantity * OrderItem.price).label("total_revenue")
    ).join(
        OrderItem,
        Product.id == OrderItem.product_id
    ).join(
        Order,
        Order.id == OrderItem.order_id
    ).filter(
        Order.order_status != "CANCELLED"
    ).group_by(
        Product.name
    ).order_by(
        func.sum(OrderItem.quantity).desc()
    ).limit(limit).all()
    
    result = []
    for item in sales:
        result.append({
            "product_name": item.name,
            "total_quantity": int(item.total_quantity or 0),
            "total_revenue": float(item.total_revenue or 0)
        })
    return result

def get_customer_purchase_trends(db: Session):
    total_users = db.query(User).count()
    active_users = db.query(func.count(func.distinct(Order.user_id))).filter(
        Order.order_status != "CANCELLED"
    ).scalar()
    
    total_orders = db.query(Order).filter(Order.order_status != "CANCELLED").count()
    total_revenue = db.query(func.sum(Order.final_amount)).filter(Order.order_status != "CANCELLED").scalar() or 0
    
    avg_order_value = total_revenue / total_orders if total_orders > 0 else 0
    avg_orders_per_active_user = total_orders / active_users if active_users and active_users > 0 else 0
    
    return {
        "total_users": total_users,
        "active_users": active_users or 0,
        "avg_order_value": float(avg_order_value),
        "avg_orders_per_active_user": float(avg_orders_per_active_user)
    }

def get_inventory_movement_report(db: Session):
    inventory = db.query(
        Product.name,
        Inventory.available_stock,
        func.sum(OrderItem.quantity).label("total_sold")
    ).outerjoin(
        Inventory, Product.id == Inventory.product_id
    ).outerjoin(
        OrderItem, Product.id == OrderItem.product_id
    ).group_by(
        Product.name, Inventory.available_stock
    ).all()
    
    result = []
    for item in inventory:
        available = item.available_stock or 0
        sold = item.total_sold or 0
        turnover_rate = float(sold) / (float(available) + float(sold)) if (available + sold) > 0 else 0.0
        
        result.append({
            "product_name": item.name,
            "available_stock": available,
            "total_sold": int(sold),
            "turnover_rate": float(turnover_rate)
        })
    return result