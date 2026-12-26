
import { apiRequest } from "./api"

function getAuthHeaders() {
  const token = localStorage.getItem("twiggy_token")

  if (!token) {
    throw new Error("Authentication token not found")
  }

  return {
    Authorization: `Bearer ${token}`,
  }
}

export interface PlaceOrderRequest {
  confirmation_id: string
  high_value_confirmed: boolean
}

export interface PlaceOrderResponse {
  order_id: number
  status: string
  total_amount: number
  message: string
}

export interface OrderPreview {
  confirmation_id: string
  expires_in_minutes: number
  restaurant: string
  items: {
    dish_id: string
    dish_name: string
    unit_price: number
    quantity: number
  }[]
  total_amount: number
  delivery_address: string
  requires_additional_confirmation: boolean
  message: string
}
export interface OrderItem {
  dish_id: string
  dish_name: string
  unit_price: number
  quantity: number
}

export interface Order {
  order_id: number
  restaurant_id: string
  status: string
  total_amount: number
  delivery_address: string
  created_at: string
  items: OrderItem[]
}

export interface TrackOrderResponse {
  order_id: number
  status: string
  message: string
}
export interface CancelOrderResponse {
  order_id: number
  status: string
  message: string
}

export async function previewOrder(): Promise<OrderPreview> {
  return apiRequest<OrderPreview>("/api/orders/preview", {
    method: "POST",
    headers: getAuthHeaders(),
  })
}
export async function placeOrder(
  data: PlaceOrderRequest
): Promise<PlaceOrderResponse> {
  return apiRequest<PlaceOrderResponse>("/api/orders/place", {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  })
}

export async function getOrderHistory(): Promise<Order[]> {
  return apiRequest<Order[]>("/api/orders/", {
    headers: getAuthHeaders(),
  })
}


export async function trackOrder(
  orderId: number
): Promise<TrackOrderResponse> {
  return apiRequest<TrackOrderResponse>(
    `/api/orders/${orderId}/track`,
    {
      headers: getAuthHeaders(),
    }
  )
}


export async function advanceOrder(orderId: number): Promise<string> {
  return apiRequest<string>(`/api/orders/${orderId}/advance`, {
    method: "POST",
    headers: getAuthHeaders(),
  })
}

export async function cancelOrder(
  orderId: number
): Promise<CancelOrderResponse> {
  return apiRequest<CancelOrderResponse>(
    `/api/orders/${orderId}/cancel`,
    {
      method: "POST",
      headers: getAuthHeaders(),
    }
  )
}
