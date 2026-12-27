
import requests
import time
from app.database.connection import settings

GEMINI_URL = (
    "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
)

MODEL_NAME = "gemini-3.1-flash-lite"


def chat_completion(
    messages: list[dict],
    tools: list[dict] | None = None,
) -> dict:

    api_key = settings.GEMINI_API_KEY

    if not api_key:
        raise ValueError("GEMINI_API_KEY is missing from .env")

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    payload = {
        "model": MODEL_NAME,
        "messages": messages,
        "max_tokens": 1000,
    }

    if tools:
        payload["tools"] = tools
        payload["tool_choice"] = "auto"

    retryable_statuses = {429, 500, 502, 503, 504}

    for attempt in range(4):
        try:
            response = requests.post(
                GEMINI_URL,
                headers=headers,
                json=payload,
                timeout=90,
            )
        except requests.RequestException:
            if attempt == 3:
                raise

            wait_time = 2 ** (attempt + 1)
            print(f"Gemini connection issue. Retrying in {wait_time}s...")
            time.sleep(wait_time)
            continue

        if response.status_code in retryable_statuses:
            if attempt < 3:
                wait_time = 2 ** (attempt + 1)
                print(
                    f"Gemini returned {response.status_code}. "
                    f"Retrying in {wait_time}s..."
                )
                time.sleep(wait_time)
                continue

        if not response.ok:
            raise RuntimeError(
                f"Gemini API Error {response.status_code}: "
                f"{response.text[:1000]}"
            )

        return response.json()

    raise RuntimeError("Gemini remained unavailable after retries.")
