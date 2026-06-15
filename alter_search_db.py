import os
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)

with engine.connect() as conn:
    try:
        conn.execute(text("ALTER TABLE products ADD COLUMN brand VARCHAR(255) DEFAULT NULL;"))
        print("Added brand column")
    except Exception as e:
        print("brand column error:", e)

    try:
        conn.execute(text("ALTER TABLE products ADD COLUMN is_discounted BOOLEAN DEFAULT FALSE;"))
        print("Added is_discounted column")
    except Exception as e:
        print("is_discounted column error:", e)

    try:
        conn.execute(text("ALTER TABLE products ADD COLUMN discount_percent FLOAT DEFAULT 0;"))
        print("Added discount_percent column")
    except Exception as e:
        print("discount_percent column error:", e)

    conn.commit()

print("Done: products table updated for Advanced Search module.")
