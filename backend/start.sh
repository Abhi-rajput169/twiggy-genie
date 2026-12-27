#!/usr/bin/env bash
set -euo pipefail

# Start the internal MCP server on localhost:8001
uv run uvicorn app.mcp_server.server:app --host 127.0.0.1 --port 8001 &
MCP_PID=$!

cleanup() {
  kill "$MCP_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

# Wait briefly for MCP server to start listening
for i in $(seq 1 30); do
  if ! kill -0 "$MCP_PID" 2>/dev/null; then
    echo "MCP server exited unexpectedly." >&2
    exit 1
  fi
  if python -c "import socket; s=socket.create_connection(('127.0.0.1', 8001), 0.5); s.close()" 2>/dev/null; then
    break
  fi
  sleep 0.5
done

# Start the public FastAPI server
exec uv run uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}"
