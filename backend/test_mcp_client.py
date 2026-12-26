
import asyncio
from getpass import getpass

from app.agent.mcp_client import call_mcp_tool


async def main():
    token = getpass("Enter your Twiggy Genie API token: ")

    result = await call_mcp_tool(
        access_token=token,
        tool_name="preview_order",
        arguments={},
    )

    print("\nORDER PREVIEW RESULT:\n")
    print(result)


if __name__ == "__main__":
    asyncio.run(main())