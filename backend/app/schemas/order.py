
from pydantic import BaseModel, Field


class PlaceOrderRequest(BaseModel):
    confirmation_id: str = Field(min_length=10, max_length=100)
    high_value_confirmed: bool = False


class OrderItemResponse(BaseModel):
    dish_id: str
    dish_name: str
    unit_price: int
    quantity: int


class OrderResponse(BaseModel):
    order_id: int
    status: str
    total_amount: int
    message: str


class OrderHistoryItem(BaseModel):
    order_id: int
    restaurant_id: str
    status: str
    total_amount: int
    delivery_address: str
    created_at: str
