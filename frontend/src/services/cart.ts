
import { apiRequest } from "./api"

export interface CartItemResponse {
  id: number
  dish_id: string
  quantity: number
  dish_name: string
  unit_price: number
  subtotal: number
}

export interface CartResponse {
  cart_id: number
  items: CartItemResponse[]
  total_items: number
  total_amount: number
}

function getAuthHeaders() {
  const token = localStorage.getItem("twiggy_token")

  if (!token) {
    throw new Error("Authentication token not found")
  }

  return {
    Authorization: `Bearer ${token}`,
  }
}

export async function getCart(): Promise<CartResponse> {
  return apiRequest<CartResponse>("/api/cart/", {
    headers: getAuthHeaders(),
  })
}

export async function addCartItem(
  dishId: string,
  quantity: number
): Promise<string> {
  return apiRequest<string>("/api/cart/items", {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      dish_id: dishId,
      quantity,
    }),
  })
}

export async function updateCartItem(
  itemId: number,
  quantity: number
): Promise<string> {
  return apiRequest<string>(
    `/api/cart/items/${itemId}`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ quantity }),
    }
  )
}

export async function removeCartItem(
  itemId: number
): Promise<string> {
  return apiRequest<string>(
    `/api/cart/items/${itemId}`,
    {
      method: "DELETE",
      headers: getAuthHeaders(),
    }
  )
}