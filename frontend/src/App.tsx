import RecentOrders from "./pages/RecentOrders"
import { useState } from "react"
import { useEffect } from "react"
import { getCurrentUser, type UserProfile } from "./services/auth"
import Header from "./components/layout/Header"
import Sidebar from "./components/layout/Sidebar"
import ChatArea from "./components/chat/ChatArea"
import CartPanel from "./components/cart/CartPanel"
import FoodPreferences from "./pages/FoodPreferences"
import Settings from "./pages/Settings"
import Onboarding from "./pages/Onboarding"
import {
  addCartItem,
  getCart,
  updateCartItem,
  removeCartItem,
} from "./services/cart"


export type Message = {
  role: "user" | "assistant"
  content: string
  timestamp: string

  type?:
  | "restaurants"
  | "menu"
  | "cart"
  | "order_preview"
  | "order_success"
  | "order_tracking"
  | "order_cancelled"
  | "text"

  data?: unknown
  recommendations?: RecommendationItem[]

  restaurants?: {
    restaurant_id: string
    name: string
    city: string
    cuisine: string
    rating: number
    price_band: number
    delivery_eta_minutes: number | null
    description: string
  }[]

  menu?: {
    restaurant_id: string
    restaurant_name: string
    dishes: {
      dish_id: string
      name: string
      veg_type: string
      jain_friendly: boolean
      spice_level: number
      allergens: string[]
      price: number
      prep_minutes: number
      rating: number
    }[]
    total_dishes: number
  }

  cart?: {
    cart_id: number
    items: {
      id: number
      dish_id: string
      dish_name: string
      quantity: number
      unit_price: number
      subtotal: number
    }[]
    total_items: number
    total_amount: number
  }
}


export type CartItem = {
  id: string | number
  name: string
  price: number
  emoji: string
  quantity: number
  color: string
}

export type RecommendationItem = CartItem & {
  dish_id: string
  restaurant: string
  rating: number
  deliveryTime: string
  veg_type: string
  jain_friendly: boolean
  spice_level: number
  allergens: string[]
  prep_minutes: number
}

function App() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [activeView, setActiveView] = useState<
    "chat" | "orders" | "preferences" | "settings"
  >("chat")
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const profile = await getCurrentUser()
        setUser(profile)
        setIsAuthenticated(true)
      } catch {
        setUser(null)
        setIsAuthenticated(false)
      } finally {
        setIsAuthLoading(false)
      }
    }

    checkAuth()
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return

    getCart()
      .then((cart) => {
        setCartItems(
          cart.items.map((item) => ({
            id: item.id,
            name: item.dish_name,
            price: item.unit_price,
            emoji: "🍽️",
            quantity: item.quantity,
            color: "bg-orange-100",
          }))
        )
      })
      .catch((error) => {
        console.error("Failed to load cart:", error)
      })
  }, [isAuthenticated])


  const addToCart = async (newItem: CartItem) => {
    try {
      await addCartItem(String(newItem.id), newItem.quantity)

      const cart = await getCart()

      setCartItems(
        cart.items.map((item) => ({
          id: item.id,
          name: item.dish_name,
          price: item.unit_price,
          emoji: "🍽️",
          quantity: item.quantity,
          color: "bg-orange-100",
        }))
      )

      console.log("Cart updated:", cart)

    } catch (error) {
      console.error("Failed to add item to cart:", error)

      let message = "Unable to add this item. Please try again."

      if (error instanceof Error) {
        try {
          const details = JSON.parse(error.message)

          if (details.detail?.includes("another restaurant")) {
            message =
              "Your cart already contains items from another restaurant. Please clear your cart before adding items from this restaurant."
          }
        } catch {
          // Keep the default error message.
        }
      }

      alert(message)
    }

  }
  const refreshCart = async () => {
    try {
      const cart = await getCart()

      setCartItems(
        cart.items.map((item) => ({
          id: item.id,
          name: item.dish_name,
          price: item.unit_price,
          emoji: "🍽️",
          quantity: item.quantity,
          color: "bg-orange-100",
        }))
      )
    } catch (error) {
      console.error("Failed to refresh cart:", error)
    }
  }

  if (isAuthLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#FCFCFA]">
        <p className="text-gray-500">Loading Twiggy Genie...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <Onboarding
        onAuthenticated={(profile) => {
          setUser(profile)
          setIsAuthenticated(true)
        }}
      />
    )
  }

  return (
    <div className="h-screen flex flex-col bg-[#FCFCFA] overflow-hidden">
      <Header
        onCartClick={() => setIsMobileCartOpen(true)}
        onMenuClick={() => setIsMobileMenuOpen(true)}
      />

      <div className="flex flex-1 min-h-0">
        {/* Sidebar: hidden on mobile */}
        <div className="hidden lg:block">
          <Sidebar
            activeView={activeView}
            onNewChat={() => {
              setMessages([])
              setActiveView("chat")
            }}
            onShowChat={() => setActiveView("chat")}
            onShowOrders={() => setActiveView("orders")}
            onShowPreferences={() => setActiveView("preferences")}
            onShowSettings={() => setActiveView("settings")}
          />
        </div>

        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/40 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <div
              className="h-full w-[80%] max-w-xs bg-white"
              onClick={(e) => e.stopPropagation()}
            >
              <Sidebar
                activeView={activeView}
                onNewChat={() => {
                  setMessages([])
                  setActiveView("chat")
                  setIsMobileMenuOpen(false)
                }}
                onShowChat={() => {
                  setActiveView("chat")
                  setIsMobileMenuOpen(false)
                }}
                onShowOrders={() => {
                  setActiveView("orders")
                  setIsMobileMenuOpen(false)
                }}
                onShowPreferences={() => {
                  setActiveView("preferences")
                  setIsMobileMenuOpen(false)
                }}
                onShowSettings={() => {
                  setActiveView("settings")
                  setIsMobileMenuOpen(false)
                }}
              />
            </div>
          </div>
        )}


        {/* Main Content */}
        {activeView === "chat" ? (
          <ChatArea
            messages={messages}
            setMessages={setMessages}
            onAddToCart={addToCart}
            onCartChanged={refreshCart}
          />
        ) : activeView === "orders" ? (
          <RecentOrders
            onReorder={(items) => {
              items.forEach((item) => addToCart(item))
            }}
          />
        ) : activeView === "preferences" ? (
          <FoodPreferences />
        ) : (
          <Settings />
        )}

        {/* Cart */}
        <div className="hidden lg:block">
          <CartPanel
            items={cartItems}
            setItems={setCartItems}
            onContinueShopping={() => {
              setActiveView("chat")
            }}
          />
        </div>
        {isMobileCartOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/40 md:hidden animate-in fade-in duration-200"
            onClick={() => setIsMobileCartOpen(false)}
          >
            <div
              className="absolute right-0 top-0 h-full w-[85%] max-w-sm bg-white animate-in slide-in-from-right duration-300"
              onClick={(e) => e.stopPropagation()}
            >
              <CartPanel
                items={cartItems}
                setItems={setCartItems}
                onContinueShopping={() => {
                  setActiveView("chat")
                  setIsMobileCartOpen(false)
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
