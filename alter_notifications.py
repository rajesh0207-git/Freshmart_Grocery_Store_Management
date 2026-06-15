import os
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    print("No database URL")
    exit(1)

engine = create_engine(DATABASE_URL)

with engine.begin() as conn:
    try:
        conn.execute(text("ALTER TABLE notifications ADD COLUMN order_id INTEGER NULL;"))
        print("Successfully added order_id column.")
    except Exception as e:
        print("Error adding order_id (might already exist):", e)

    try:
        conn.execute(text("ALTER TABLE notifications ADD CONSTRAINT fk_notifications_order_id FOREIGN KEY (order_id) REFERENCES orders(id);"))
        print("Successfully added foreign key constraint for order_id.")
    except Exception as e:
        print("Error adding foreign key constraint (might already exist):", e)
