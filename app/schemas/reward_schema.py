from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class RewardTransactionSchema(BaseModel):
    id: int
    points_earned: int
    points_used: int
    description: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class RewardBalanceResponse(BaseModel):
    total_points: int
    history: List[RewardTransactionSchema]
