from pydantic import BaseModel, Field, ConfigDict


class AddToCartRequest(BaseModel):
    dish_id: str
    quantity: int = Field(default=1, ge=1, le=20)


class UpdateCartItemRequest(BaseModel):
    quantity: int = Field(ge=1, le=20)


class CartItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    dish_id: str
    quantity: int
    dish_name: str
    unit_price: int
    subtotal: int


class CartResponse(BaseModel):
    cart_id: int
    items: list[CartItemResponse]
    total_items: int
    total_amount: int