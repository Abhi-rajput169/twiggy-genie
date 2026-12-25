
import hashlib

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.database.connection import SessionLocal
from app.models import User


bearer_scheme = HTTPBearer(auto_error=False)


def get_current_eval_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> User:

    # Check whether the Bearer token exists
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Bearer token required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Hash the received token
    token_hash = hashlib.sha256(
        credentials.credentials.encode()
    ).hexdigest()

    # Find the user associated with this token
    with SessionLocal() as db:
        user = db.scalar(
            select(User)
            .options(selectinload(User.profile))
            .where(
                User.api_token_hash == token_hash,
                User.is_active.is_(True),
            )
        )

        if user is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or inactive token",
                headers={"WWW-Authenticate": "Bearer"},
            )

        return user
