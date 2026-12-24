
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Restaurant, Dish


def get_restaurant_menu(
    db: Session,
    restaurant_id: str,
    diet: str,
    allergens: list[str],
):
    # Check whether restaurant exists
    restaurant = db.get(Restaurant, restaurant_id)

    if restaurant is None:
        return None

    # Get all dishes belonging to this restaurant
    query = select(Dish).where(
        Dish.restaurant_id == restaurant_id
    )

    # Apply dietary restrictions
    if diet == "veg":
        query = query.where(Dish.veg_type == "veg")

    elif diet == "jain":
        query = query.where(Dish.jain_friendly.is_(True))

    elif diet == "eggetarian":
        query = query.where(
            Dish.veg_type.in_(["veg", "egg"])
        )

    # Exclude dishes containing user allergens
    for allergen in allergens:
        query = query.where(
            ~Dish.allergens.contains([allergen.lower()])
        )

    dishes = db.scalars(query.order_by(Dish.rating.desc())).all()

    return {
        "restaurant": restaurant,
        "dishes": dishes,
    }
