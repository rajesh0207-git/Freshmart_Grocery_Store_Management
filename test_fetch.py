import asyncio
import httpx

async def test_fetch():
    async with httpx.AsyncClient() as client:
        res = await client.post("http://127.0.0.1:8000/api/auth/login", json={
            "email": "test@example.com", 
            "password": "password"
        })
        if res.status_code != 200:
            print("Login failed! Trying to register...")
            res = await client.post("http://127.0.0.1:8000/api/auth/register", json={
                "username": "test_notif",
                "email": "test@example.com",
                "password": "password",
                "role": "CUSTOMER"
            })
            if res.status_code != 200:
                print("Register failed:", res.text)
                return
            res = await client.post("http://127.0.0.1:8000/api/auth/login", json={
                "email": "test@example.com", 
                "password": "password"
            })
            if res.status_code != 200:
                print("Login failed after register!")
                return
        
        token = res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        print("Fetching notifications...")
        res = await client.get("http://127.0.0.1:8000/api/notifications/", headers=headers)
        print("Status:", res.status_code)
        if res.status_code != 200:
            print("Error:", res.text)
            
        print("Fetching unread count...")
        res = await client.get("http://127.0.0.1:8000/api/notifications/unread-count", headers=headers)
        print("Status:", res.status_code)
        if res.status_code != 200:
            print("Error:", res.text)

if __name__ == "__main__":
    asyncio.run(test_fetch())
