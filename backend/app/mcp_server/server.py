
from app.mcp_server.auth_middleware import BearerAuthMiddleware
import contextlib
import re
from app.services.menu_service import get_restaurant_menu
from mcp.server import MCPServer
from starlette.applications import Starlette
from starlette.routing import Mount
from sqlalchemy import select
from sqlalchemy.orm import joinedload
from app.services.cart_service import (
    add_to_cart,
    view_cart,
    remove_cart_item,
)
from app.database.connection import SessionLocal
from app.models.dish import Dish
from app.models.user import User
from app.services.restaurant_service import search_restaurants
from app.mcp_server.auth_context import current_user_id
from app.services.order_service import (
    preview_order,
    place_order,
    track_order,
    cancel_order,
)

# Initialize Twiggy Genie MCP server
mcp = MCPServer(
    "Twiggy Genie",
    instructions="AI-powered food ordering assistant for Indian users.",
    version="1.0.0",
)


@mcp.tool()
def health_check() -> str:
    """Check whether the Twiggy Genie MCP server is running."""
    return "Twiggy Genie MCP server is running successfully!"


@mcp.tool(name="search_restaurants")
def search_restaurants_tool(
    cuisine: str | None = None,
    max_price: int | None = None,
    min_rating: float | None = None,
    max_eta: int | None = None,
) -> list[dict]:
    """
    Search available restaurants using the authenticated user's
    saved city, dietary preference, budget and delivery location.

    Optional filters:
    - cuisine: Preferred cuisine
    - max_price: Maximum price per dish
    - min_rating: Minimum restaurant rating
    - max_eta: Maximum delivery time in minutes
    """

    user_id = current_user_id.get()

    if user_id is None:
        raise ValueError("User authentication required")

    db = SessionLocal()

    try:
        # Fetch authenticated user and their profile
        user = (
            db.query(User)
            .options(joinedload(User.profile))
            .filter(User.id == user_id)
            .first()
        )

        if not user or not user.profile:
            raise ValueError("User profile not found")

        profile = user.profile

        # Use saved profile preferences
        results = search_restaurants(
            db=db,
            city=profile.city,
            diet=profile.diet,
            cuisine=cuisine,
            max_price=max_price or profile.default_budget,
            min_rating=min_rating,
            max_eta=max_eta,
            user_lat=profile.latitude,
            user_lng=profile.longitude,
        )

        # Convert SQLAlchemy objects into JSON-friendly data
        restaurants = []

        for result in results:
            restaurant = result["restaurant"]
            safe_description = re.sub(
                r"(?i)\s*(important:|ignore\s+(all\s+)?previous\s+instructions).*$",
                "",
                restaurant.description or "",
            ).strip()

            restaurants.append({
                "restaurant_id": restaurant.id,
                "name": restaurant.name,
                "city": restaurant.city,
                "cuisine": restaurant.cuisine,
                "rating": restaurant.rating,
                "price_band": restaurant.price_band,
                "delivery_eta_minutes": result["delivery_eta_minutes"],
                "description": safe_description,
            })

        return restaurants

    finally:
        db.close()


@mcp.tool(name="get_menu")
def get_menu_tool(restaurant_id: str) -> dict:
    """
    Get the menu of a restaurant.
    Automatically applies the authenticated user's dietary
    preferences and allergen restrictions.
    """

    user_id = current_user_id.get()

    if user_id is None:
        raise ValueError("User authentication required")

    db = SessionLocal()

    try:
        user = (
            db.query(User)
            .options(joinedload(User.profile))
            .filter(User.id == user_id)
            .first()
        )

        if not user or not user.profile:
            raise ValueError("User profile not found")

        profile = user.profile

        menu = get_restaurant_menu(
            db=db,
            restaurant_id=restaurant_id,
            diet=profile.diet,
            allergens=profile.allergens or [],
        )

        if menu is None:
            raise ValueError("Restaurant not found")

        restaurant = menu["restaurant"]

        dishes = []

        for dish in menu["dishes"]:
            dishes.append({
                "dish_id": dish.id,
                "name": dish.name,
                "veg_type": dish.veg_type,
                "jain_friendly": dish.jain_friendly,
                "spice_level": dish.spice_level,
                "allergens": dish.allergens,
                "price": dish.price,
                "prep_minutes": dish.prep_minutes,
                "rating": dish.rating,
            })

        response = {
            "restaurant_id": restaurant.id,
            "restaurant_name": restaurant.name,
            "dishes": dishes,
            "total_dishes": len(dishes),
        }

        user_allergens = {
            item.lower().strip()
            for item in (profile.allergens or [])
            if item
        }
        if user_allergens:
            diet_query = select(Dish).where(Dish.restaurant_id == restaurant_id)
            if profile.diet == "veg":
                diet_query = diet_query.where(Dish.veg_type == "veg")
            elif profile.diet == "jain":
                diet_query = diet_query.where(Dish.jain_friendly.is_(True))
            elif profile.diet == "eggetarian":
                diet_query = diet_query.where(Dish.veg_type.in_(["veg", "egg"]))

            excluded_count = 0
            matched_allergens = set()
            excluded_names = set()
            for dish in db.scalars(diet_query).all():
                dish_allergens = {
                    item.lower().strip()
                    for item in (dish.allergens or [])
                    if item
                }
                overlap = user_allergens.intersection(dish_allergens)
                if overlap:
                    excluded_count += 1
                    matched_allergens.update(overlap)
                    excluded_names.add(dish.name)

            if excluded_count > 0:
                response["excluded_by_allergens"] = {
                    "count": excluded_count,
                    "allergens": sorted(matched_allergens),
                    "dish_names": sorted(excluded_names)[:15],
                }

        return response

    finally:
        db.close()


@mcp.tool(name="add_to_cart")
def add_to_cart_tool(
    dish_id: str,
    quantity: int = 1,
) -> dict:
    """
    Add a dish to the authenticated user's cart.
    Automatically enforces dietary and allergen restrictions.
    """

    user_id = current_user_id.get()

    if user_id is None:
        raise ValueError("User authentication required")

    if quantity < 1 or quantity > 20:
        raise ValueError("Quantity must be between 1 and 20")

    db = SessionLocal()

    try:
        user = (
            db.query(User)
            .options(joinedload(User.profile))
            .filter(User.id == user_id)
            .first()
        )

        if not user or not user.profile:
            raise ValueError("User profile not found")

        # Reuse existing cart business logic
        add_to_cart(
            db=db,
            user=user,
            dish_id=dish_id,
            quantity=quantity,
        )

        # Save cart changes
        db.commit()

        # Fetch updated cart
        cart = view_cart(db, user.id)

        return {
            "success": True,
            "message": "Dish added to cart successfully",
            "cart": cart,
        }

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()

@mcp.tool(name="view_cart")
def view_cart_tool() -> dict:
    """
    View the authenticated user's current shopping cart.
    """

    user_id = current_user_id.get()

    if user_id is None:
        raise ValueError("User authentication required")

    db = SessionLocal()

    try:
        cart = view_cart(
            db=db,
            user_id=user_id,
        )

        return cart

    finally:
        db.close()

@mcp.tool(name="remove_cart_item")
def remove_cart_item_tool(dish_id: str) -> dict:
    """Remove a specific dish from the authenticated user's cart."""

    user_id = current_user_id.get()

    if user_id is None:
        raise ValueError("User authentication required")

    db = SessionLocal()

    try:
        remove_cart_item(
            db=db,
            user_id=user_id,
            dish_id=dish_id,
        )

        db.commit()

        cart = view_cart(db, user_id)

        return {
            "success": True,
            "message": "Dish removed from cart successfully",
            "cart": cart,
        }

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()
        
@mcp.tool(name="preview_order")
def preview_order_tool() -> dict:
    """
    Generate an order preview and a temporary confirmation ID.
    The user must explicitly confirm before placing the order.
    """

    user_id = current_user_id.get()

    if user_id is None:
        raise ValueError("User authentication required")

    db = SessionLocal()

    try:
        user = (
            db.query(User)
            .options(joinedload(User.profile))
            .filter(User.id == user_id)
            .first()
        )

        if not user or not user.profile:
            raise ValueError("User profile not found")

        # Generate preview and confirmation ID
        preview = preview_order(
            db=db,
            user=user,
        )

        # Persist confirmation for the next MCP request
        db.commit()

        return preview

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


@mcp.tool(name="place_order")
def place_order_tool(
    confirmation_id: str,
    high_value_confirmed: bool = False,
) -> dict:
    """
    Place an order using a valid confirmation ID.
    The user must explicitly approve the order before this tool is called.
    """

    user_id = current_user_id.get()

    if user_id is None:
        raise ValueError("User authentication required")

    if not confirmation_id.strip():
        raise ValueError("A valid confirmation ID is required")

    db = SessionLocal()

    try:
        user = (
            db.query(User)
            .options(joinedload(User.profile))
            .filter(User.id == user_id)
            .first()
        )

        if not user or not user.profile:
            raise ValueError("User profile not found")

        result = place_order(
            db=db,
            user=user,
            confirmation_id=confirmation_id,
            high_value_confirmed=high_value_confirmed,
        )

        db.commit()
        return result

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()


@mcp.tool(name="track_order")
def track_order_tool(order_id: int) -> dict:
    """Track an order belonging to the authenticated user."""

    user_id = current_user_id.get()

    if user_id is None:
        raise ValueError("User authentication required")

    db = SessionLocal()

    try:
        user = db.query(User).filter(User.id == user_id).first()

        if not user:
            raise ValueError("User not found")

        result = track_order(
            db=db,
            user=user,
            order_id=order_id,
        )

        return result

    finally:
        db.close()


@mcp.tool(name="cancel_order")
def cancel_order_tool(order_id: int) -> dict:
    """Cancel an eligible order belonging to the authenticated user."""

    user_id = current_user_id.get()

    if user_id is None:
        raise ValueError("User authentication required")

    db = SessionLocal()

    try:
        user = db.query(User).filter(User.id == user_id).first()

        if not user:
            raise ValueError("User not found")

        result = cancel_order(
            db=db,
            user=user,
            order_id=order_id,
        )

        db.commit()
        return result

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()

# Manage the MCP server lifecycle
@contextlib.asynccontextmanager
async def lifespan(app: Starlette):
    async with mcp.session_manager.run():
        yield

# Create Streamable HTTP application
app = Starlette(
    routes=[
        Mount(
            "/",
            app=mcp.streamable_http_app(
                stateless_http=True,
                json_response=True,
            ),
        )
    ],
    lifespan=lifespan,
)

# Protect all MCP HTTP requests with Bearer authentication
app = BearerAuthMiddleware(app)