import asyncio
import httpx

async def test_order_status():
    async with httpx.AsyncClient() as client:
        # Admin login
        res = await client.post("http://127.0.0.1:8000/api/auth/login", json={
            "email": "admin@example.com", # wait, do we have an admin? We need admin token to update order status!
            "password": "admin"
        })
        if res.status_code != 200:
            print("Failed to login as admin:", res.text)
            return
            
        token = res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Get all orders to find an order_id
        res = await client.get("http://127.0.0.1:8000/api/orders/admin/all", headers=headers)
        if res.status_code != 200:
            print("Failed to get orders:", res.text)
            return
            
        orders = res.json()
        if not orders:
            print("No orders found!")
            return
            
        order_id = orders[0]["id"]
        print(f"Updating order {order_id} to SHIPPED")
        
        res = await client.put(f"http://127.0.0.1:8000/api/orders/{order_id}/status", json={
            "order_status": "SHIPPED"
        }, headers=headers)
        
        print("Response:", res.status_code, res.text)

if __name__ == "__main__":
    asyncio.run(test_order_status())
