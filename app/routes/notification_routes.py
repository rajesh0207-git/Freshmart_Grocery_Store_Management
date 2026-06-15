import asyncio
import json
from datetime import datetime

from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException
from fastapi import Request
from fastapi.responses import StreamingResponse

from sqlalchemy.orm import Session

from app.core.database import get_db

from app.middleware.auth_middleware import (
    get_current_user
)

from app.schemas.notification_schema import (
    NotificationResponseSchema
)

from app.services.notification_service import (
    get_user_notifications,
    get_unread_count,
    mark_notification_as_read,
    mark_all_notifications_as_read,
    delete_notification
)

router = APIRouter(
    prefix="/api/notifications",
    tags=["Notifications"]
)


# ─────────────────────────────────────────────
# SSE – live notification stream per user
# ─────────────────────────────────────────────

# In-memory registry: user_id → set of asyncio.Queue objects
_sse_clients: dict[int, set] = {}


def push_notification_to_user(user_id: int, notification: dict):
    """Called by services to push a notification event to connected SSE clients."""
    queues = _sse_clients.get(user_id, set())
    for q in queues:
        try:
            q.put_nowait(notification)
        except asyncio.QueueFull:
            pass


@router.get("/stream")
async def notification_stream(
    request: Request,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    """
    Server-Sent Events endpoint.
    The browser connects here once; the server pushes JSON events whenever
    a new notification is created for this user.
    """
    user_id = current_user.id
    queue: asyncio.Queue = asyncio.Queue(maxsize=50)

    # Register this client
    _sse_clients.setdefault(user_id, set()).add(queue)

    async def event_generator():
        # Send an initial "connected" heartbeat
        yield f"data: {json.dumps({'type': 'connected', 'user_id': user_id})}\n\n"

        try:
            while True:
                if await request.is_disconnected():
                    break

                try:
                    # Wait up to 25 s then send a keep-alive comment
                    notification = await asyncio.wait_for(queue.get(), timeout=25)
                    payload = json.dumps(notification, default=str)
                    yield f"data: {payload}\n\n"
                except asyncio.TimeoutError:
                    # Keep-alive ping so the connection isn't dropped
                    yield ": ping\n\n"
        finally:
            _sse_clients.get(user_id, set()).discard(queue)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )


# ─────────────────────────────────────────────
# REST endpoints
# ─────────────────────────────────────────────

@router.get(
    "/",
    response_model=list[NotificationResponseSchema]
)
def my_notifications(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return get_user_notifications(db, current_user.id)


@router.get("/unread-count")
def unread_count(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    count = get_unread_count(db, current_user.id)
    return {"unread_count": count}


@router.put(
    "/{notification_id}/read",
    response_model=NotificationResponseSchema
)
def read_notification(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    notification = mark_notification_as_read(db, notification_id, current_user.id)
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    return notification


@router.put("/mark-all-read")
def read_all_notifications(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    mark_all_notifications_as_read(db, current_user.id)
    return {"message": "All notifications marked as read"}


@router.delete("/{notification_id}")
def remove_notification(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    deleted = delete_notification(db, notification_id, current_user.id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {"message": "Notification deleted successfully"}