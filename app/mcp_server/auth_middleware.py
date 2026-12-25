
import hashlib
import json

from app.database.connection import SessionLocal
from app.models.user import User
from app.mcp_server.auth_context import current_user_id


class BearerAuthMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        # Allow application lifecycle events
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        # Only protect the MCP endpoint.
        # Let Inspector's OAuth discovery/registration requests pass through.
        if scope.get("path") != "/mcp":
            await self.app(scope, receive, send)
            return
        
         # Extract Authorization header
        headers = dict(scope.get("headers", []))
        authorization = headers.get(b"authorization", b"").decode()

        if not authorization.startswith("Bearer "):
            await self.unauthorized(send, "Missing Bearer token")
            return

        token = authorization.removeprefix("Bearer ").strip()

        if not token:
            await self.unauthorized(send, "Empty Bearer token")
            return

        # Hash the token before checking the database
        token_hash = hashlib.sha256(token.encode()).hexdigest()

        db = SessionLocal()

        try:
            user = db.query(User).filter(
                User.api_token_hash == token_hash,
                User.is_active.is_(True),
            ).first()

            if not user:
                await self.unauthorized(send, "Invalid or inactive token")
                return

            # Set authenticated user for this request
            user_id = user.id

            context_token = current_user_id.set(user_id)

            try:
                await self.app(scope, receive, send)
            finally:
                current_user_id.reset(context_token)

        finally:
            db.close()

    async def unauthorized(self, send, message: str):
        body = json.dumps({"detail": message}).encode()

        await send({
            "type": "http.response.start",
            "status": 401,
            "headers": [
                (b"content-type", b"application/json"),
                (b"content-length", str(len(body)).encode()),
            ],
        })

        await send({
            "type": "http.response.body",
            "body": body,
        })
