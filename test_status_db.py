import sys
import os

sys.path.append("d:/Task_Mangement_system/freshmart_Grocery_Store_Management")

import app.main
from app.core.database import SessionLocal
from app.services.order_service import update_order_status
from app.models.order import Order

db = SessionLocal()
try:
    print("Testing update_order_status")
    order = db.query(Order).first()
    if not order:
        print("No order found in db to test.")
    else:
        print(f"Updating order {order.id} to SHIPPED")
        updated = update_order_status(db, order.id, "SHIPPED")
        print("Success:", updated.order_status)
except Exception as e:
    import traceback
    traceback.print_exc()
finally:
    db.close()
