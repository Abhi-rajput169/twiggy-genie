
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.connection import SessionLocal
from app.core.auth import get_current_eval_user
from app.models import User
from app.schemas.commerce import RestaurantSearchResponse
from app.services.restaurant_service import search_restaurants
from app.services.menu_service import get_restaurant_menu
from app.schemas.commerce import DishResponse
from fastapi import HTTPException

router = APIRouter(prefix="/api/restaurants", tags=["Restaurants"])


def get_db():
    with SessionLocal() as db:
        yield db


@router.get("/", response_model=list[RestaurantSearchResponse])
def get_restaurants(
    cuisine: str | None = None,
    max_price: int | None = Query(default=None, gt=0),
    min_rating: float | None = Query(default=None, ge=0, le=5),
    max_eta: int | None = Query(default=None, gt=0),
    current_user: User = Depends(get_current_eval_user),
    db: Session = Depends(get_db),
):
    profile = current_user.profile

    results = search_restaurants(
        db=db,
        city=profile.city,
        diet=profile.diet,
        cuisine=cuisine,
        max_price=max_price,
        min_rating=min_rating,
        max_eta=max_eta,
        user_lat=profile.latitude,
        user_lng=profile.longitude,
    )

    return [
        {
            **item["restaurant"].__dict__,
            "delivery_eta_minutes": item["delivery_eta_minutes"],
        }
        for item in results
    ]


@router.get("/{restaurant_id}/menu")
def get_menu(
    restaurant_id: str,
    current_user: User = Depends(get_current_eval_user),
    db: Session = Depends(get_db),
):
    result = get_restaurant_menu(
        db=db,
        restaurant_id=restaurant_id,
        diet=current_user.profile.diet,
        allergens=current_user.profile.allergens,
    )

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Restaurant not found",
        )

    return {
        "restaurant_id": restaurant_id,
        "restaurant_name": result["restaurant"].name,
        "dishes": [
            DishResponse.model_validate(dish)
            for dish in result["dishes"]
        ],
    }
