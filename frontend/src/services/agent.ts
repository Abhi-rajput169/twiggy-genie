
import { apiRequest } from "./api"

export interface AgentRestaurant {
  restaurant_id: string
  name: string
  city: string
  cuisine: string
  rating: number
  price_band: number
  delivery_eta_minutes: number | null
  description: string
}

export interface AgentChatResponse {
  response: string
  type:
    | "restaurants"
    | "menu"
    | "cart"
    | "order_preview"
    | "order_success"
    | "order_tracking"
    | "order_cancelled"
    | "text"
  data: unknown

  recommendations?: {
  id: string
  dish_id: string
  name: string
  price: number
  emoji: string
  quantity: number
  color: string
  restaurant: string
  rating: number
  deliveryTime: string
  veg_type: string
  jain_friendly: boolean
  spice_level: number
  allergens: string[]
  prep_minutes: number
}[]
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
