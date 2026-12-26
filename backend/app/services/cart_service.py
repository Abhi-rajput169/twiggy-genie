
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import Cart, CartItem, Dish, Restaurant


def get_or_create_cart(db: Session, user_id):
    cart = db.scalar(
        select(Cart)
        .options(selectinload(Cart.items))
        .where(
            Cart.user_id == user_id,
            Cart.status == "active"
        )
    )

    if cart is None:
        cart = Cart(user_id=user_id, status="active")
        db.add(cart)
        db.flush()

    return cart


def add_to_cart(db: Session, user, dish_id: str, quantity: int):
    dish = db.get(Dish, dish_id)

    if dish is None:
        raise ValueError("Dish not found")

    profile = user.profile

    # Diet validation
    if profile.diet == "veg" and dish.veg_type != "veg":
        raise ValueError("This dish is not vegetarian")

    if profile.diet == "jain" and not dish.jain_friendly:
        raise ValueError("This dish is not Jain-friendly")

    if profile.diet == "eggetarian" and dish.veg_type == "nonveg":
        raise ValueError("Non-vegetarian dishes are not allowed")

    # Allergen validation
    user_allergens = {
        item.lower().strip() for item in profile.allergens
    }
    dish_allergens = {
        item.lower().strip() for item in dish.allergens
    }

    if user_allergens.intersection(dish_allergens):
        raise ValueError("Dish contains an allergen from your profile")

    restaurant = db.get(Restaurant, dish.restaurant_id)

    if restaurant is None or not restaurant.is_open:
        raise ValueError("Restaurant is closed or unavailable")

    cart = get_or_create_cart(db, user.id)

    # Keep one restaurant per cart for now
    if cart.items:
        existing_dish = db.get(Dish, cart.items[0].dish_id)

        if existing_dish.restaurant_id != dish.restaurant_id:
            raise ValueError(
                "Your cart already contains items from another restaurant. Clear it first."
            )

    cart_item = db.scalar(
        select(CartItem).where(
            CartItem.cart_id == cart.id,
            CartItem.dish_id == dish_id
        )
    )

    if cart_item:
        cart_item.quantity += quantity
    else:
        cart_item = CartItem(
            cart_id=cart.id,
            dish_id=dish_id,
            quantity=quantity
        )
        db.add(cart_item)

    db.flush()
    return cart

def remove_cart_item(db: Session, user_id, dish_id: str):
    cart = get_or_create_cart(db, user_id)

    cart_item = db.scalar(
        select(CartItem).where(
            CartItem.cart_id == cart.id,
            CartItem.dish_id == dish_id
        )
    )

    if cart_item is None:
        raise ValueError("Dish not found in your cart")

    db.delete(cart_item)
    db.flush()

    return cart

def view_cart(db: Session, user_id):
    cart = get_or_create_cart(db, user_id)

    items = []
    total_amount = 0
    total_items = 0

    for item in cart.items:
        dish = db.get(Dish, item.dish_id)

        subtotal = dish.price * item.quantity

        items.append({
            "id": item.id,
            "dish_id": dish.id,
            "dish_name": dish.name,
            "quantity": item.quantity,
            "unit_price": dish.price,
            "subtotal": subtotal
        })

        total_amount += subtotal
        total_items += item.quantity

    return {
        "cart_id": cart.id,
        "items": items,
        "total_items": total_items,
        "total_amount": total_amount
    }
