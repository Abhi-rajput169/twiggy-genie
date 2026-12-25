import RecentOrders from "./pages/RecentOrders"
import { useState } from "react"
import Header from "./components/layout/Header"
import Sidebar from "./components/layout/Sidebar"
import ChatArea from "./components/chat/ChatArea"
import CartPanel from "./components/cart/CartPanel"
import FoodPreferences from "./pages/FoodPreferences"
import Settings from "./pages/Settings"

export type Message = {
  role: "user" | "assistant"
  content: string
  timestamp: string
  recommendations?: RecommendationItem[]
}

export type CartItem = {
  id: number
  name: string
  price: number
  emoji: string
  quantity: number
  color: string
}
export type RecommendationItem = CartItem & {
  restaurant: string
  rating: number
  deliveryTime: string
}

function App() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
const [activeView, setActiveView] = useState<
  "chat" | "orders" | "preferences" | "settings"
>("chat")
  const [cartItems, setCartItems] = useState<CartItem[]>([
    {
      id: 1,
      name: "Paneer Butter Masala",
      price: 220,
      emoji: "🥘",
      quantity: 1,
      color: "bg-orange-100",
    },
    {
      id: 2,
      name: "Butter Naan",
      price: 45,
      emoji: "🫓",
      quantity: 1,
      color: "bg-yellow-100",
    },
  ])
  const addToCart = (newItem: CartItem) => {
  setCartItems((currentItems) => {
    const existingItem = currentItems.find(
      (item) => item.id === newItem.id
    )

    if (existingItem) {
      return currentItems.map((item) =>
        item.id === newItem.id
          ? { ...item, quantity: item.quantity + newItem.quantity }
          : item
      )
    }

    return [...currentItems, newItem]
  })
}

  return (
  <div className="h-screen flex flex-col bg-[#FCFCFA] overflow-hidden">
    <Header
      onCartClick={() => setIsMobileCartOpen(true)}
      onMenuClick={() => setIsMobileMenuOpen(true)}
    />

    <div className="flex flex-1 min-h-0">
      {/* Sidebar: hidden on mobile */}
      <div className="hidden md:block">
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
    className="fixed inset-0 z-50 bg-black/40 md:hidden"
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
    <div className="hidden md:block">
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
