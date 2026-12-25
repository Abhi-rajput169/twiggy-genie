
from contextvars import ContextVar
from uuid import UUID

# Stores the authenticated user ID for the current request
current_user_id: ContextVar[UUID | None] = ContextVar(
    "current_user_id",
    default=None,
)
