
import math

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Restaurant, Dish


def calculate_distance_km(lat1, lng1, lat2, lng2):
    """Calculate distance between two geographic coordinates."""
    earth_radius = 6371

    lat1, lng1, lat2, lng2 = map(
        math.radians, [lat1, lng1, lat2, lng2]
    )

    dlat = lat2 - lat1
    dlng = lng2 - lng1

    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(lat1)
        * math.cos(lat2)
        * math.sin(dlng / 2) ** 2
    )

    return 2 * earth_radius * math.asin(math.sqrt(a))


def calculate_delivery_eta(
    restaurant: Restaurant,
    user_lat: float,
    user_lng: float,
    prep_minutes: int = 15,
):
    """Estimate delivery time using preparation and travel time."""

    distance = calculate_distance_km(
        restaurant.lat,
        restaurant.lng,
        user_lat,
        user_lng,
    )

    # Assume average delivery speed of 25 km/hour
    travel_minutes = math.ceil((distance / 25) * 60)

    return prep_minutes + travel_minutes


def search_restaurants(
    db: Session,
    city: str,
    diet: str | None = None,
    cuisine: str | None = None,
    max_price: int | None = None,
    min_rating: float | None = None,
    max_eta: int | None = None,
    user_lat: float | None = None,
    user_lng: float | None = None,
):
    query = select(Restaurant).where(
        Restaurant.city.ilike(city),
        Restaurant.is_open.is_(True),
    )

    if cuisine:
        query = query.where(Restaurant.cuisine.ilike(f"%{cuisine}%"))

    if min_rating is not None:
        query = query.where(Restaurant.rating >= min_rating)

    if max_price is not None:
        query = query.join(Dish).where(Dish.price <= max_price)

    if diet:
        if diet == "veg":
            query = query.where(
                Restaurant.id.in_(
                    select(Dish.restaurant_id).where(Dish.veg_type == "veg")
                )
            )
        elif diet == "jain":
            query = query.where(
                Restaurant.id.in_(
                    select(Dish.restaurant_id).where(
                        Dish.jain_friendly.is_(True)
                    )
                )
            )
        elif diet == "eggetarian":
            query = query.where(
                Restaurant.id.in_(
                    select(Dish.restaurant_id).where(
                        Dish.veg_type.in_(["veg", "egg"])
                    )
                )
            )

    query = query.distinct().order_by(Restaurant.rating.desc())

    restaurants = db.scalars(query).all()

    results = []

    for restaurant in restaurants:
        eta = None

        if user_lat is not None and user_lng is not None:
            # Use the quickest dish preparation time at this restaurant
            fastest_prep = db.scalar(
                select(Dish.prep_minutes)
                .where(Dish.restaurant_id == restaurant.id)
                .order_by(Dish.prep_minutes.asc())
                .limit(1)
            )

            eta = calculate_delivery_eta(
                restaurant,
                user_lat,
                user_lng,
                fastest_prep or 15,
            )

            if max_eta is not None and eta > max_eta:
                continue

        results.append({
            "restaurant": restaurant,
            "delivery_eta_minutes": eta,
        })

    return results
