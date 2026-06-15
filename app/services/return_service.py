from sqlalchemy.orm import Session, joinedload
from app.models.return_request import ReturnRequest
from app.models.order import Order
from app.services.notification_service import create_notification
from fastapi import HTTPException

def create_return_request(db: Session, user_id: int, order_id: int, reason: str):
    # Check if order exists and belongs to user
    order = db.query(Order).filter(Order.id == order_id, Order.user_id == user_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Check if order is eligible for return (usually DELIVERED)
    if order.order_status != "DELIVERED":
        raise HTTPException(status_code=400, detail="Only delivered orders can be returned")
        
    # Check if return request already exists
    existing_return = db.query(ReturnRequest).filter(ReturnRequest.order_id == order_id).first()
    if existing_return:
        raise HTTPException(status_code=400, detail="Return request already exists for this order")
        
    new_return = ReturnRequest(
        order_id=order_id,
        user_id=user_id,
        reason=reason,
        status="PENDING"
    )
    
    db.add(new_return)

    # Update order status to indicate return is pending
    order.order_status = "RETURN_PENDING"

    db.commit()
    db.refresh(new_return)

    # Notify user that return request was submitted
    create_notification(
        db,
        user_id,
        "Return Request Submitted",
        f"Your return request for Order #FMRT-00{order_id} has been submitted and is under review.",
        "RETURN"
    )

    return new_return

def get_user_returns(db: Session, user_id: int):
    return db.query(ReturnRequest).options(joinedload(ReturnRequest.order)).filter(ReturnRequest.user_id == user_id).order_by(ReturnRequest.created_at.desc()).all()

def get_all_returns(db: Session):
    return db.query(ReturnRequest).options(joinedload(ReturnRequest.order)).order_by(ReturnRequest.created_at.desc()).all()

def update_return_status(db: Session, return_id: int, status: str):
    return_req = db.query(ReturnRequest).filter(ReturnRequest.id == return_id).first()
    if not return_req:
        return None
        
    return_req.status = status

    # Update the order status based on the return status
    order = db.query(Order).filter(Order.id == return_req.order_id).first()
    if order:
        if status == "APPROVED":
            order.order_status = "RETURN_APPROVED"
        elif status == "COMPLETED":
            order.order_status = "RETURN_COMPLETED"
        elif status == "REJECTED":
            order.order_status = "DELIVERED"  # Revert back to delivered

    db.commit()
    db.refresh(return_req)

    # Send notification to the user about the return status
    status_messages = {
        "APPROVED": f"Your return request for Order #FMRT-00{return_req.order_id} has been approved! A pickup will be scheduled soon.",
        "REJECTED": f"Your return request for Order #FMRT-00{return_req.order_id} has been rejected.",
        "COMPLETED": f"Your return for Order #FMRT-00{return_req.order_id} is complete. Refund has been processed.",
    }
    if status in status_messages:
        create_notification(
            db,
            return_req.user_id,
            "Return Update",
            status_messages[status],
            "RETURN"
        )

    return return_req
