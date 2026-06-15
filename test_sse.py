import asyncio
import httpx
import json
import sys
import os

sys.path.append("d:/Task_Mangement_system/freshmart_Grocery_Store_Management")
from app.models.user import User

async def test_sse():
    # 1. Login to get token
    async with httpx.AsyncClient() as client:
        # Assuming admin/admin or something
        # Let's register a test user
        import random
        num = random.randint(1000, 9999)
        email = f"test{num}@example.com"
        res = await client.post("http://127.0.0.1:8000/api/auth/register", json={
            "username": f"test{num}",
            "email": email,
            "password": "password",
            "role": "CUSTOMER"
        })
        
        # Login
        res = await client.post("http://127.0.0.1:8000/api/auth/login", json={
            "email": email,
            "password": "password"
        })
        token = res.json()["access_token"]
        user_id = res.json()["user"]["id"]
        print(f"Logged in user_id={user_id}")

        # 2. Open SSE stream
        headers = {"Authorization": f"Bearer {token}", "Accept": "text/event-stream"}
        
        async with client.stream("GET", "http://127.0.0.1:8000/api/notifications/stream", headers=headers) as response:
            print(f"SSE connected: {response.status_code}")
            
            # Start a background task to create an order and update status
            async def trigger():
                await asyncio.sleep(2)
                # Let's just create a notification directly
                print("Triggering notification...")
                # We can't easily trigger the DB from here without importing app stuff, so let's import and run it
                from app.core.database import SessionLocal
                from app.services.notification_service import create_order_notification
                db = SessionLocal()
                create_order_notification(db, user_id, 1, "CONFIRMED")
                db.commit()
                db.close()
                print("Triggered notification directly.")
                
            asyncio.create_task(trigger())
            
            async for line in response.aiter_lines():
                if line:
                    print(f"Received: {line}")
                    if "Order Confirmed" in line:
                        print("SUCCESS!")
                        break

if __name__ == "__main__":
    asyncio.run(test_sse())
