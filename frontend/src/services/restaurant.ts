
import { apiRequest } from "./api"

export interface Restaurant {
  id: string
  name: string
  city: string
  cuisine: string
  description: string
  rating: number
  is_open: boolean
  price_band: number
  delivery_eta_minutes: number | null
}

export interface RestaurantFilters {
  cuisine?: string
  max_price?: number
  min_rating?: number
  max_eta?: number
}

export async function getRestaurants(
  filters: RestaurantFilters = {}
): Promise<Restaurant[]> {
  const token = localStorage.getItem("twiggy_token")

  if (!token) {
    throw new Error("Authentication token not found")
  }

  const params = new URLSearchParams()

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      params.append(key, String(value))
    }
  })

  const query = params.toString()
  const endpoint = `/api/restaurants/${query ? `?${query}` : ""}`

  return apiRequest<Restaurant[]>(endpoint, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}


export interface MenuDish {
  id: string
  restaurant_id: string
  name: string
  veg_type: "veg" | "jain" | "eggetarian" | "nonveg"
  jain_friendly: boolean
  spice_level: number
  allergens: string[]
  price: number
  prep_minutes: number
  rating: number
}

export interface RestaurantMenu {
  restaurant_id: string
  restaurant_name: string
  dishes: MenuDish[]
}

export async function getRestaurantMenu(
  restaurantId: string
): Promise<RestaurantMenu> {
  const token = localStorage.getItem("twiggy_token")

  if (!token) {
    throw new Error("Authentication token not found")
  }

  return apiRequest<RestaurantMenu>(
    `/api/restaurants/${restaurantId}/menu`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  )
}
