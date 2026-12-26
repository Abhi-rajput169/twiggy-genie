
import os
import requests
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("OPENROUTER_API_KEY")

url = "https://openrouter.ai/api/v1/chat/completions"

headers = {
    "Authorization": f"Bearer {API_KEY}",
    "Content-Type": "application/json",
}

payload = {
    "model": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
    "messages": [
        {
            "role": "user",
            "content": "Find vegetarian restaurants in Bengaluru."
        }
    ],
    "tools": [
        {
            "type": "function",
            "function": {
                "name": "search_restaurants",
                "description": "Search restaurants using city and dietary preference.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "city": {
                            "type": "string"
                        },
                        "diet": {
                            "type": "string",
                            "enum": ["veg", "non_veg", "both"]
                        }
                    },
                    "required": ["city", "diet"]
                }
            }
        }
    ],
    "tool_choice": "auto"
}

response = requests.post(
    url,
    headers=headers,
    json=payload,
    timeout=60
)

print("HTTP Status:", response.status_code)

if response.ok:
    result = response.json()
    message = result["choices"][0]["message"]

    print("\nModel:", result.get("model"))
    print("\nTool call:", message.get("tool_calls"))
    print("\nText response:", message.get("content"))
else:
    print("\nError:", response.text)
