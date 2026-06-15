import os
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)

with engine.connect() as conn:
    try:
        conn.execute(text("ALTER TABLE orders ADD COLUMN delivery_slot_id INT DEFAULT NULL;"))
        print("Added delivery_slot_id")
    except Exception as e:
        print("delivery_slot_id error:", e)
        
    try:
        conn.execute(text("ALTER TABLE orders ADD CONSTRAINT fk_delivery_slot FOREIGN KEY (delivery_slot_id) REFERENCES delivery_slots(id);"))
        print("Added foreign key for delivery_slot_id")
    except Exception as e:
        print("foreign key error:", e)
    
    conn.commit()
print("Done")
