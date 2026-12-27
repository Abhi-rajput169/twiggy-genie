
import json
import logging

logger = logging.getLogger(__name__)
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field

from app.agent.agent import run_agent
from app.agent.mcp_client import call_mcp_tool
from app.core.auth import get_current_eval_user
from app.models import User


router = APIRouter(prefix="/api/agent", tags=["AI Agent"])

bearer_scheme = HTTPBearer()


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=5000)


class OrderConfirmationRequest(BaseModel):
    confirmation_id: str = Field(min_length=1)
    high_value_confirmed: bool = False


@router.post("/chat")
async def chat_with_agent(
    payload: ChatRequest,
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    current_user: User = Depends(get_current_eval_user),
):
    try:
        response = await run_agent(
            user_message=payload.message,
            access_token=credentials.credentials,
        )

        return response

    except Exception as error:
       logger.exception("Agent request failed")

       raise HTTPException(
            status_code=502,
            detail=f"Agent request failed: {type(error).__name__}",
        )


@router.post("/confirm-order")
async def confirm_order(
    payload: OrderConfirmationRequest,
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    current_user: User = Depends(get_current_eval_user),
):
    try:
        result = await call_mcp_tool(
            access_token=credentials.credentials,
            tool_name="place_order",
            arguments={
                "confirmation_id": payload.confirmation_id,
                "high_value_confirmed": payload.high_value_confirmed,
            },
        )

        try:
            return json.loads(result)
        except json.JSONDecodeError:
            return {"result": result}

    except Exception as error:
        raise HTTPException(
            status_code=502,
            detail=f"Order confirmation failed: {type(error).__name__}",
        )
