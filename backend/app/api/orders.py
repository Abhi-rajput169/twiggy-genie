
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.api.restaurants import get_db
from app.core.auth import get_current_eval_user
from app.models import User, Order
from app.schemas.order import PlaceOrderRequest, OrderResponse
from app.services.order_service import preview_order, place_order

router = APIRouter(
    prefix="/api/orders",
    tags=["Orders"]
)


@router.post("/preview")
def preview(
    current_user: User = Depends(get_current_eval_user),
    db: Session = Depends(get_db),
):
    try:
        result = preview_order(db, current_user)
        db.commit()
        return result
    except ValueError as error:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(error))


@router.post("/place", response_model=OrderResponse)
def place(
    payload: PlaceOrderRequest,
    current_user: User = Depends(get_current_eval_user),
    db: Session = Depends(get_db),
):
    try:
        result = place_order(
        db,
        current_user,
        payload.confirmation_id,
        payload.high_value_confirmed,
        )
        db.commit()
        return result
    except ValueError as error:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(error))


@router.get("/")
def order_history(
    current_user: User = Depends(get_current_eval_user),
    db: Session = Depends(get_db),
):
    orders = db.scalars(
        select(Order)
        .options(selectinload(Order.items))
        .where(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
    ).all()

    return [
        {
            "order_id": order.id,
            "restaurant_id": order.restaurant_id,
            "status": order.status,
            "total_amount": order.total_amount,
            "delivery_address": order.delivery_address,
            "created_at": order.created_at.isoformat(),
            "items": [
                {
                    "dish_id": item.dish_id,
                    "dish_name": item.dish_name,
                    "unit_price": item.unit_price,
                    "quantity": item.quantity,
                }
                for item in order.items
            ]
        }
        for order in orders
    ]

ORDER_STATUSES = [
    "PLACED",
    "ACCEPTED",
    "PREPARING",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
]


@router.get("/{order_id}/track")
def track_order(
    order_id: int,
    current_user: User = Depends(get_current_eval_user),
    db: Session = Depends(get_db),
):
    order = db.scalar(
        select(Order).where(
            Order.id == order_id,
            Order.user_id == current_user.id,
        )
    )

    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")

    return {
        "order_id": order.id,
        "status": order.status,
        "message": f"Your order is currently {order.status.lower().replace('_', ' ')}."
    }


@router.post("/{order_id}/advance")
def advance_order_status(
    order_id: int,
    current_user: User = Depends(get_current_eval_user),
    db: Session = Depends(get_db),
):
    order = db.scalar(
        select(Order).where(
            Order.id == order_id,
            Order.user_id == current_user.id,
        )
    )

    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")

    current_index = ORDER_STATUSES.index(order.status)

    if current_index == len(ORDER_STATUSES) - 1:
        return {
            "order_id": order.id,
            "status": order.status,
            "message": "Order has already been delivered."
        }

    order.status = ORDER_STATUSES[current_index + 1]
    db.commit()

    return {
        "order_id": order.id,
        "status": order.status,
        "message": "Order status updated successfully."
    }

@router.post("/{order_id}/cancel")
def cancel_order(
    order_id: int,
    current_user: User = Depends(get_current_eval_user),
    db: Session = Depends(get_db),
):
    order = db.scalar(
        select(Order).where(
            Order.id == order_id,
            Order.user_id == current_user.id,
        )
    )

    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")

    allowed_statuses = ["PLACED", "ACCEPTED", "PREPARING"]

    if order.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail=f"Order cannot be cancelled when status is {order.status}"
        )

    order.status = "CANCELLED"
    db.commit()

    return {
        "order_id": order.id,
        "status": order.status,
        "message": "Order cancelled successfully."
    }