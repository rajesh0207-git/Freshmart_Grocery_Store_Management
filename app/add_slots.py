import sys
import os

# Add the project root to the sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.core.database import SessionLocal
from app.models.delivery_slot import DeliverySlot
from datetime import time

def add_mock_slots():
    db = SessionLocal()
    try:
        # Check if slots already exist
        if db.query(DeliverySlot).count() == 0:
            slots = [
                DeliverySlot(slot_name="Morning Delivery", start_time=time(8, 0), end_time=time(12, 0), available_capacity=10, is_active=True),
                DeliverySlot(slot_name="Afternoon Delivery", start_time=time(12, 0), end_time=time(16, 0), available_capacity=10, is_active=True),
                DeliverySlot(slot_name="Evening Delivery", start_time=time(16, 0), end_time=time(20, 0), available_capacity=10, is_active=True),
            ]
            db.add_all(slots)
            db.commit()
            print("Mock delivery slots added successfully.")
        else:
            print("Delivery slots already exist.")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    add_mock_slots()
