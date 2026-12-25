
import hashlib
import secrets
import uuid

from pwdlib import PasswordHash

from app.database.connection import SessionLocal
from app.models import User, UserProfile
from app.schemas.eval import EvalTokenRequest


password_hash = PasswordHash.recommended()


def create_eval_user(payload: EvalTokenRequest) -> str:
    # Generate a secure token for the evaluator
    raw_token = secrets.token_urlsafe(32)

    # Store only its SHA-256 hash
    token_hash = hashlib.sha256(raw_token.encode()).hexdigest()

    # Generate internal credentials for this evaluation user
    email = f"eval-{uuid.uuid4()}@twiggy.local"
    random_password = secrets.token_urlsafe(32)
    hashed_password = password_hash.hash(random_password)

    # Create user and profile in one database transaction
    with SessionLocal.begin() as db:
        user = User(
            email=email,
            hashed_password=hashed_password,
            api_token_hash=token_hash,
        )
        db.add(user)
        db.flush()

        profile = UserProfile(
            user_id=user.id,
            city=payload.city,
            diet=payload.diet,
            allergens=payload.allergens,
            default_budget=payload.budget,
        )
        db.add(profile)

    # Return the original token only once
    return raw_token
