import sys
import os

# Add to path
sys.path.append("d:/Task_Mangement_system/freshmart_Grocery_Store_Management")

from app.core.database import SessionLocal
from app.services.notification_service import create_order_notification

db = SessionLocal()
try:
    print("Creating order notification...")
    notif = create_order_notification(db, user_id=1, order_id=1, status="CONFIRMED")
    print(f"Created: {notif.id} {notif.title}")
except Exception as e:
    import traceback
    traceback.print_exc()
finally:
    db.close()
