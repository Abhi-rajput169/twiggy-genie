
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.restaurants import get_db
from app.core.auth import get_current_eval_user
from app.models import User, CartItem
from app.schemas.cart import (
    AddToCartRequest,
    UpdateCartItemRequest,
    CartResponse,
)
from app.services.cart_service import add_to_cart, view_cart

router = APIRouter(
    prefix="/api/cart",
    tags=["Cart"]
)


@router.post("/items")
def add_item(
    payload: AddToCartRequest,
    current_user: User = Depends(get_current_eval_user),
    db: Session = Depends(get_db),
):
    try:
        result = add_to_cart(
            db=db,
            user=current_user,
            dish_id=payload.dish_id,
            quantity=payload.quantity
        )
        db.commit()
        return {"message": "Item added to cart successfully"}

    except ValueError as error:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(error))


@router.get("/", response_model=CartResponse)
def get_cart(
    current_user: User = Depends(get_current_eval_user),
    db: Session = Depends(get_db),
):
    result = view_cart(db, current_user.id)
    db.commit()
    return result


@router.patch("/items/{item_id}")
def update_item(
    item_id: int,
    payload: UpdateCartItemRequest,
    current_user: User = Depends(get_current_eval_user),
    db: Session = Depends(get_db),
):
    item = db.get(CartItem, item_id)

    if item is None:
        raise HTTPException(status_code=404, detail="Cart item not found")

    # Verify ownership through the cart
    if item.cart.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Cart item not found")

    item.quantity = payload.quantity
    db.commit()

    return {"message": "Cart quantity updated successfully"}


@router.delete("/items/{item_id}")
def remove_item(
    item_id: int,
    current_user: User = Depends(get_current_eval_user),
    db: Session = Depends(get_db),
):
    item = db.get(CartItem, item_id)

    if item is None or item.cart.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Cart item not found")

    db.delete(item)
    db.commit()

    return {"message": "Item removed from cart successfully"}
