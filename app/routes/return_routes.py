from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.middleware.auth_middleware import get_current_user, admin_required
from app.schemas.return_schema import CreateReturnSchema, ReturnResponseSchema, UpdateReturnStatusSchema
from app.services.return_service import create_return_request, get_user_returns, get_all_returns, update_return_status

router = APIRouter(
    prefix="/api/returns",
    tags=["Returns"]
)

@router.post("/", response_model=ReturnResponseSchema)
def submit_return_request(
    payload: CreateReturnSchema,
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    try:
        return create_return_request(
            db, 
            user_id=current_user.id, 
            order_id=payload.order_id, 
            reason=payload.reason
        )
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/my-returns", response_model=list[ReturnResponseSchema])
def my_returns(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    return get_user_returns(db, current_user.id)

@router.get("/admin/all", response_model=list[ReturnResponseSchema])
def all_returns(
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):
    return get_all_returns(db)

@router.put("/admin/{return_id}/status", response_model=ReturnResponseSchema)
def change_return_status(
    return_id: int,
    payload: UpdateReturnStatusSchema,
    db: Session = Depends(get_db),
    current_user = Depends(admin_required)
):
    return_req = update_return_status(db, return_id, payload.status)
    if not return_req:
        raise HTTPException(status_code=404, detail="Return request not found")
    return return_req
