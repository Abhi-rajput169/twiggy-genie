
from fastapi import APIRouter, status

from app.schemas.eval import EvalTokenRequest, EvalTokenResponse
from app.services.eval_auth import create_eval_user
from app.core.auth import get_current_eval_user
from app.models import User
from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi import HTTPException
from sqlalchemy import select
from app.models import UserProfile
from app.api.restaurants import get_db

from app.models import User
from app.schemas.eval import ProfileUpdateRequest


router = APIRouter(prefix="/api/eval", tags=["Evaluation"])


@router.post(
    "/token",
    response_model=EvalTokenResponse,
    status_code=status.HTTP_201_CREATED,
)
def generate_eval_token(payload: EvalTokenRequest):
    token = create_eval_user(payload)
    return {"token": token}

@router.get("/me")
def get_eval_user(
    current_user: User = Depends(get_current_eval_user),
):
    return {
        "user_id": str(current_user.id),
        "email": current_user.email,
        "city": current_user.profile.city,
        "diet": current_user.profile.diet,
        "allergens": current_user.profile.allergens,
        "budget": current_user.profile.default_budget,
    }

@router.patch("/profile")
def update_profile(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_eval_user),
    db: Session = Depends(get_db),
):
    profile = db.scalar(
        select(UserProfile).where(
            UserProfile.user_id == current_user.id
        )
    )

    if profile is None:
        raise HTTPException(status_code=404, detail="User profile not found")

    profile.full_name = payload.full_name
    profile.delivery_address = payload.delivery_address
    profile.latitude = payload.latitude
    profile.longitude = payload.longitude

    db.commit()

    return {"message": "Profile updated successfully"}