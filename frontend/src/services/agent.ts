
import { apiRequest } from "./api"

export interface AgentChatResponse {
  response: string
}

export async function sendAgentMessage(
  message: string
): Promise<AgentChatResponse> {
  return apiRequest<AgentChatResponse>("/api/agent/chat", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("twiggy_token")}`,
    },
    body: JSON.stringify({ message }),
  })
}
