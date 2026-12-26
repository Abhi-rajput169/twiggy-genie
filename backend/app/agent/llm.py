
import requests

from app.database.connection import settings

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

MODEL_NAME = "openai/gpt-oss-120b"


def chat_completion(
    messages: list[dict],
    tools: list[dict] | None = None,
) -> dict:

    api_key = settings.GROQ_API_KEY

    if not api_key:
        raise ValueError("GROQ_API_KEY is missing from .env")

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    payload = {
        "model": MODEL_NAME,
        "messages": messages,
    }

    if tools:
        payload["tools"] = tools
        payload["tool_choice"] = "auto"

    response = requests.post(
        GROQ_URL,
        headers=headers,
        json=payload,
        timeout=60,
    )

    response.raise_for_status()

    return response.json()
