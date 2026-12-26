
import asyncio
from getpass import getpass

from app.agent.agent import run_agent


async def main():
    token = getpass("Enter your Twiggy Genie API token: ")

    message = (
    "Review my cart and prepare my order."
)

    try:
        response = await run_agent(
            user_message=message,
            access_token=token,
        )

        print("\nTwiggy Genie response:")
        print(response)

    except Exception as error:
        print("\nAgent failed:")
        print(type(error).__name__, str(error))


if __name__ == "__main__":
    asyncio.run(main())
