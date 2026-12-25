
import secrets
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import (
    Cart,
    CartItem,
    Dish,
    Restaurant,
    Order,
    OrderItem,
    Confirmation,
)


def preview_order(db: Session, user):
    cart = db.scalar(
        select(Cart)
        .options(selectinload(Cart.items))
        .where(
            Cart.user_id == user.id,
            Cart.status == "active"
        )
    )

    if cart is None or not cart.items:
        raise ValueError("Your cart is empty")

    profile = user.profile

    if not profile.delivery_address:
        raise ValueError("Please add a delivery address to your profile")

    restaurant_id = None
    cart_snapshot = []
    total_amount = 0

    for item in cart.items:
        dish = db.get(Dish, item.dish_id)

        if dish is None:
            raise ValueError("A dish in your cart is unavailable")

        restaurant_id = dish.restaurant_id

        cart_snapshot.append({
            "dish_id": dish.id,
            "dish_name": dish.name,
            "unit_price": dish.price,
            "quantity": item.quantity,
        })

        total_amount += dish.price * item.quantity

    restaurant = db.get(Restaurant, restaurant_id)

    if restaurant is None or not restaurant.is_open:
        raise ValueError("Restaurant is closed or unavailable")

    requires_additional_confirmation = total_amount > 2000

    if requires_additional_confirmation:
        message = (
            "Your order exceeds ₹2,000. "
            "Please provide additional confirmation before placing it."
        )
    else:
        message = "Please confirm before placing your order."
    
    confirmation_id = secrets.token_urlsafe(24)

    confirmation = Confirmation(
        confirmation_id=confirmation_id,
        user_id=user.id,
        cart_id=cart.id,
        cart_snapshot=cart_snapshot,
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=5),
    )

    db.add(confirmation)
    db.flush()

    return {
    "confirmation_id": confirmation_id,
    "expires_in_minutes": 5,
    "restaurant": restaurant.name,
    "items": cart_snapshot,
    "total_amount": total_amount,
    "delivery_address": profile.delivery_address,
    "requires_additional_confirmation": requires_additional_confirmation,
    "message": message,
    }

def place_order(
    db: Session,
    user,
    confirmation_id: str,
    high_value_confirmed: bool = False,
):
    confirmation = db.scalar(
        select(Confirmation)
        .where(
            Confirmation.confirmation_id == confirmation_id,
            Confirmation.user_id == user.id
        )
        .with_for_update()
    )

    if confirmation is None:
        raise ValueError("Invalid confirmation ID")

    if confirmation.is_used:
        raise ValueError("This confirmation has already been used")

    if confirmation.expires_at <= datetime.now(timezone.utc):
        raise ValueError("Confirmation has expired. Preview your order again.")

    cart = db.scalar(
        select(Cart)
        .options(selectinload(Cart.items))
        .where(
            Cart.id == confirmation.cart_id,
            Cart.user_id == user.id,
            Cart.status == "active"
        )
        .with_for_update()
    )

    if cart is None or not cart.items:
        raise ValueError("Cart is empty or unavailable")

    current_snapshot = []

    for item in cart.items:
        dish = db.get(Dish, item.dish_id)

        if dish is None:
            raise ValueError("A dish in your cart is unavailable")

        current_snapshot.append({
            "dish_id": dish.id,
            "dish_name": dish.name,
            "unit_price": dish.price,
            "quantity": item.quantity,
        })

    # Ensure cart has not changed after preview
    if sorted(current_snapshot, key=lambda x: x["dish_id"]) != sorted(
        confirmation.cart_snapshot,
        key=lambda x: x["dish_id"]
    ):
        raise ValueError("Cart changed after preview. Please preview again.")

    restaurant_id = current_snapshot[0]["dish_id"]
    first_dish = db.get(Dish, restaurant_id)
    restaurant = db.get(Restaurant, first_dish.restaurant_id)

    if restaurant is None or not restaurant.is_open:
        raise ValueError("Restaurant is closed or unavailable")

    profile = user.profile

    total_amount = sum(
        item["unit_price"] * item["quantity"]
        for item in current_snapshot
    )
    if total_amount > 2000 and not high_value_confirmed:
        raise ValueError(
            "Order exceeds ₹2,000. Additional confirmation is required."
    )

    order = Order(
        user_id=user.id,
        restaurant_id=restaurant.id,
        status="PLACED",
        total_amount=total_amount,
        delivery_address=profile.delivery_address,
        delivery_latitude=profile.latitude,
        delivery_longitude=profile.longitude,
    )

    db.add(order)
    db.flush()

    for item in current_snapshot:
        db.add(
            OrderItem(
                order_id=order.id,
                dish_id=item["dish_id"],
                dish_name=item["dish_name"],
                unit_price=item["unit_price"],
                quantity=item["quantity"],
            )
        )

    confirmation.is_used = True
    cart.status = "ordered"

    db.flush()

    return {
    "order_id": order.id,
    "status": order.status,
    "total_amount": order.total_amount,
    "message": "Your order has been placed successfully!"
}


def track_order(db: Session, user, order_id: int):
    order = db.scalar(
        select(Order)
        .options(selectinload(Order.items))
        .where(
            Order.id == order_id,
            Order.user_id == user.id
        )
    )

    if order is None:
        raise ValueError("Order not found")

    return {
        "order_id": order.id,
        "status": order.status,
        "restaurant_id": order.restaurant_id,
        "total_amount": order.total_amount,
        "delivery_address": order.delivery_address,
        "created_at": order.created_at.isoformat(),
        "items": [
            {
                "dish_id": item.dish_id,
                "dish_name": item.dish_name,
                "quantity": item.quantity,
                "unit_price": item.unit_price,
            }
            for item in order.items
        ],
    }


def cancel_order(db: Session, user, order_id: int):
    order = db.scalar(
        select(Order)
        .where(
            Order.id == order_id,
            Order.user_id == user.id
        )
        .with_for_update()
    )

    if order is None:
        raise ValueError("Order not found")

    cancellable_statuses = {
        "PLACED",
        "ACCEPTED",
        "PREPARING",
    }

    if order.status not in cancellable_statuses:
        raise ValueError(
            f"Order cannot be cancelled when status is {order.status}"
        )

    order.status = "CANCELLED"
    db.flush()

    return {
        "order_id": order.id,
        "status": order.status,
        "message": "Your order has been cancelled successfully.",
    }
