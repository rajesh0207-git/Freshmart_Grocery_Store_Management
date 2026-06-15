from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.core.database import Base
from app.core.database import engine
from app.models.user import User
from app.models.notification import Notification

from app.routes.auth_routes import router as auth_router
from app.routes.category_routes import (router as category_router)
from app.routes.product_routes import (router as product_router)
from app.routes.cart_routes import (router as cart_router)
from app.routes.order_routes import (router as order_router)
from app.routes.payment_routes import (router as payment_router)
from app.routes.inventory_routes import (router as inventory_router)
from app.routes.delivery_routes import (router as delivery_router)
from app.routes.review_routes import (router as review_router)
from app.routes.notification_routes import (router as notification_router)
from app.routes.ai_chat_routes import router as ai_chat_router
from app.routes.analytics_routes import (router as analytics_router)
from app.routes.coupon_routes import router as coupon_router
from app.routes.wishlist_routes import router as wishlist_router
from app.routes.reward_routes import router as reward_router
from app.routes.return_routes import router as return_router
from app.routes.delivery_slot_routes import router as delivery_slot_router
from app.routes.recommendation_routes import router as recommendation_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="FreshMart API"
)

# Ensure static directory exists
os.makedirs("app/static/images/products", exist_ok=True)
app.mount("/static", StaticFiles(directory="app/static"), name="static")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(auth_router)
app.include_router(category_router)

app.include_router(product_router)
app.include_router(cart_router)
app.include_router(order_router)

app.include_router(payment_router)
app.include_router(inventory_router)
app.include_router(delivery_router)
app.include_router(review_router)
app.include_router(notification_router)
app.include_router(ai_chat_router)
app.include_router(analytics_router)
app.include_router(coupon_router)
app.include_router(wishlist_router)
app.include_router(reward_router)
app.include_router(return_router)
app.include_router(delivery_slot_router)
app.include_router(recommendation_router)

@app.get("/")
def home():

    return {
        "message": "FreshMart Backend Running"
    }