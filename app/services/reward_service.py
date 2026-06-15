from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.reward import Reward
from fastapi import HTTPException

def get_user_points_balance(db: Session, user_id: int) -> int:
    earned = db.query(func.sum(Reward.points_earned)).filter(Reward.user_id == user_id).scalar() or 0
    used = db.query(func.sum(Reward.points_used)).filter(Reward.user_id == user_id).scalar() or 0
    return earned - used

def get_user_reward_history(db: Session, user_id: int):
    return db.query(Reward).filter(Reward.user_id == user_id).order_by(Reward.created_at.desc()).all()

def add_reward_points(db: Session, user_id: int, points: int, description: str):
    reward = Reward(
        user_id=user_id,
        points_earned=points,
        points_used=0,
        description=description
    )
    db.add(reward)
    db.commit()
    db.refresh(reward)
    return reward

def use_reward_points(db: Session, user_id: int, points: int, description: str):
    current_balance = get_user_points_balance(db, user_id)
    if points > current_balance:
        raise HTTPException(status_code=400, detail="Insufficient reward points")
    
    reward = Reward(
        user_id=user_id,
        points_earned=0,
        points_used=points,
        description=description
    )
    db.add(reward)
    db.commit()
    db.refresh(reward)
    return reward
