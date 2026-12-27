
import os

from mcp import ClientSession
from mcp.client.streamable_http import (
    streamable_http_client,
    httpx2,
)

MCP_SERVER_URL = os.getenv("MCP_SERVER_URL", "http://127.0.0.1:8001/mcp")


async def get_mcp_tools(access_token: str) -> list[dict]:
    headers = {"Authorization": f"Bearer {access_token}"}

    async with httpx2.AsyncClient(
        headers=headers,
        timeout=30.0,
    ) as http_client:

        async with streamable_http_client(
            MCP_SERVER_URL,
            http_client=http_client,
        ) as (read_stream, write_stream):

            async with ClientSession(read_stream, write_stream) as session:
                await session.initialize()
                result = await session.list_tools()

                return [
                    {
                        "type": "function",
                        "function": {
                            "name": tool.name,
                            "description": tool.description or "",
                            "parameters": tool.input_schema,
                        },
                    }
                    for tool in result.tools
                ]


async def call_mcp_tool(
    access_token: str,
    tool_name: str,
    arguments: dict,
) -> str:
    headers = {"Authorization": f"Bearer {access_token}"}

    async with httpx2.AsyncClient(
        headers=headers,
        timeout=30.0,
    ) as http_client:

        async with streamable_http_client(
            MCP_SERVER_URL,
            http_client=http_client,
        ) as (read_stream, write_stream):

            async with ClientSession(read_stream, write_stream) as session:
                await session.initialize()

                result = await session.call_tool(
                    tool_name,
                    arguments=arguments,
                )

                return "\n".join(
                    content.text
                    for content in result.content
                    if hasattr(content, "text")
                )
