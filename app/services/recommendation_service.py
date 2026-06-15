from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from app.models.product import Product
from app.models.order_item import OrderItem
from app.models.order import Order

def get_popular_products(db: Session, limit: int = 10):
    """
    Returns the most popular products based on total quantity sold across all orders.
    """
    popular_query = (
        db.query(Product.id, func.sum(OrderItem.quantity).label('total_sold'))
        .join(OrderItem, Product.id == OrderItem.product_id)
        .group_by(Product.id)
        .order_by(desc('total_sold'))
        .limit(limit)
        .all()
    )
    
    if not popular_query:
        # Fallback to random or first products if no sales data
        return db.query(Product).filter(Product.is_active == True).limit(limit).all()
        
    product_ids = [item.id for item in popular_query]
    
    # Fetch products and preserve order
    products = db.query(Product).filter(Product.id.in_(product_ids), Product.is_active == True).all()
    product_map = {p.id: p for p in products}
    return [product_map[pid] for pid in product_ids if pid in product_map]

def get_frequently_bought_together(db: Session, product_id: int, limit: int = 4):
    """
    Finds products that were purchased in the same orders as the given product.
    """
    # 1. Find all order IDs that contain the given product
    subquery = (
        db.query(OrderItem.order_id)
        .filter(OrderItem.product_id == product_id)
        .subquery()
    )
    
    # 2. Find other products in those same orders, count them, and sort by frequency
    fbt_query = (
        db.query(OrderItem.product_id, func.count(OrderItem.product_id).label('frequency'))
        .filter(OrderItem.order_id.in_(subquery))
        .filter(OrderItem.product_id != product_id)
        .group_by(OrderItem.product_id)
        .order_by(desc('frequency'))
        .limit(limit)
        .all()
    )
    
    if not fbt_query:
        return []
        
    product_ids = [item.product_id for item in fbt_query]
    
    products = db.query(Product).filter(Product.id.in_(product_ids), Product.is_active == True).all()
    product_map = {p.id: p for p in products}
    return [product_map[pid] for pid in product_ids if pid in product_map]

def get_personalized_recommendations(db: Session, user_id: int, limit: int = 10):
    """
    Analyzes user's past orders to find frequently bought categories/products.
    Returns products from favored categories that aren't out of stock.
    """
    # Find user's past purchases
    user_purchases = (
        db.query(OrderItem.product_id, Product.category_id)
        .join(Order, Order.id == OrderItem.order_id)
        .join(Product, Product.id == OrderItem.product_id)
        .filter(Order.user_id == user_id)
        .all()
    )
    
    if not user_purchases:
        # Fallback to popular products if no purchase history
        return get_popular_products(db, limit)
        
    purchased_product_ids = set([item.product_id for item in user_purchases])
    purchased_categories = [item.category_id for item in user_purchases if item.category_id]
    
    # Count category frequency
    from collections import Counter
    category_counts = Counter(purchased_categories)
    
    if not category_counts:
        return get_popular_products(db, limit)
        
    # Get top categories
    top_categories = [cat[0] for cat in category_counts.most_common(3)]
    
    # Recommend active products from top categories, excluding what they already bought (to discover new),
    # or just including everything if we want to suggest re-purchases. We'll mix them.
    recommendations = (
        db.query(Product)
        .filter(Product.category_id.in_(top_categories))
        .filter(Product.is_active == True)
        .order_by(Product.stock_quantity.desc()) # Prefer items in stock
        .limit(limit * 2)
        .all()
    )
    
    # Simple scoring: prioritize products they haven't bought yet (discovery)
    # but still allow re-ordering.
    discovered = []
    reorder = []
    
    for p in recommendations:
        if p.id in purchased_product_ids:
            reorder.append(p)
        else:
            discovered.append(p)
            
    # Mix: mostly discovery, some reorder
    final_recs = discovered[:int(limit * 0.7)] + reorder[:int(limit * 0.3)]
    
    # Fill up if short
    if len(final_recs) < limit:
        remaining = [p for p in recommendations if p not in final_recs]
        final_recs.extend(remaining[:limit - len(final_recs)])
        
    return final_recs
