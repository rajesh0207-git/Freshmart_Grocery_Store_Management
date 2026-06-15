from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.middleware.auth_middleware import get_current_user
from app.schemas.reward_schema import RewardBalanceResponse
from app.services.reward_service import get_user_points_balance, get_user_reward_history

router = APIRouter(
    prefix="/api/rewards",
    tags=["Rewards"]
)

@router.get("/balance", response_model=RewardBalanceResponse)
def get_balance_and_history(
    db: Session = Depends(get_db),
    current_user = Depends(get_current_user)
):
    balance = get_user_points_balance(db, current_user.id)
    history = get_user_reward_history(db, current_user.id)
    
    return {
        "total_points": balance,
        "history": history
    }
