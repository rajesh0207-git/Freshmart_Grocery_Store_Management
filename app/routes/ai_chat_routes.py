from fastapi import APIRouter
from fastapi import Depends
from fastapi.responses import StreamingResponse

from sqlalchemy.orm import Session

from app.core.database import get_db

from app.middleware.auth_middleware import (
    get_current_user
)

from app.schemas.ai_chat_schema import (
    AIChatRequestSchema,
    AIChatResponseSchema
)

from app.services.ai_chat_service import (
    process_ai_chat,
    stream_ai_chat
)

router = APIRouter(
    prefix="/api/ai-chat",
    tags=["AI Chat"]
)


@router.post(
    "/",
    response_model=AIChatResponseSchema
)
def ai_chat(
    payload: AIChatRequestSchema,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):

    reply = process_ai_chat(
        db,
        current_user.id,
        payload.message
    )

    return {
        "reply": reply
    }

@router.post("/stream")
async def ai_chat_stream(
    payload: AIChatRequestSchema,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    # stream_ai_chat returns an async generator
    return StreamingResponse(
        stream_ai_chat(db, current_user.id, payload.message),
        media_type="text/event-stream"
    )