from typing import Literal
from pydantic import BaseModel, Field


class EvalTokenRequest(BaseModel):
    diet: Literal["veg", "jain", "eggetarian", "nonveg"]
    allergens: list[str] = Field(default_factory=list)
    city: str = Field(min_length=2, max_length=100)
    budget: int = Field(gt=0, le=100000)


class EvalTokenResponse(BaseModel):
    token: str

class ProfileUpdateRequest(BaseModel):
    full_name: str | None = None
    diet: Literal["veg", "jain", "eggetarian", "nonveg"] = "veg"
    allergens: list[str] = Field(default_factory=list)
    budget: int = Field(default=500, gt=0, le=100000)
    delivery_address: str | None = Field(
        default=None,
        min_length=5,
        max_length=500,
    )
    latitude: float | None = None
    longitude: float | None = None