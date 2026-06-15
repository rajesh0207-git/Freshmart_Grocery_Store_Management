import os
from sqlalchemy import create_engine
from dotenv import load_dotenv
from app.core.database import Base

# Import the model so it gets registered with Base
from app.models.user import User
from app.models.product import Product
from app.models.wishlist import Wishlist

load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL)

print("Creating wishlist table...")
Wishlist.__table__.create(bind=engine, checkfirst=True)
print("Done!")
