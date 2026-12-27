import type { Message, CartItem } from "../../App"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import {
  useState,
  useEffect,
  useRef,
  type Dispatch,
  type SetStateAction,
} from "react"
import {
  Sparkles,
  Paperclip,
  Mic,
  ArrowUp,
  Trash2,
} from "lucide-react"
import { sendAgentMessage } from "../../services/agent"

type ChatAreaProps = {
  messages: Message[]
  setMessages: Dispatch<SetStateAction<Message[]>>
  onAddToCart: (item: CartItem) => void
  onCartChanged: () => void
}

const suggestions = [
  {
    emoji: "🌶️",
    title: "Something spicy",
    description: "Bring on the heat",
    prompt: "Find me something spicy to eat."
  },
  {
    emoji: "🥗",
    title: "Healthy meals",
    description: "Light and nutritious",
    prompt: "Suggest some healthy meals."
  },
  {
    emoji: "💰",
    title: "Budget friendly",
    description: "Delicious under ₹200",
    prompt: "Find me delicious food under ₹200."
  },
  {
    emoji: "🍕",
    title: "Surprise me",
    description: "Find something amazing",
    prompt: "Surprise me with something delicious."
  },
]

function ChatArea({ messages, setMessages, onAddToCart, onCartChanged }: ChatAreaProps) {
  const [input, setInput] = useState("")

  const [isTyping, setIsTyping] = useState(false)


  const chatContainerRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const container = chatContainerRef.current

    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      })
    }
  }, [messages, isTyping])




  async function sendMessage(message: string) {
    const trimmedMessage = message.trim()

    if (!trimmedMessage || isTyping) return

    const timestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })

    // Show the user's message immediately.
    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: trimmedMessage,
        timestamp,
      },
    ])

    setInput("")
    setIsTyping(true)

    try {
      // Send message to the Groq-powered backend agent.
      const result = await sendAgentMessage(trimmedMessage)

      if (result.type === "cart") {
        onCartChanged()
      }

      // Display the agent response and restaurant data.
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: result.response,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          type: result.type,
          data: result.data,
          recommendations: result.recommendations,
          restaurants:
            result.type === "restaurants"
              ? result.data as Message["restaurants"]
              : undefined,
          menu:
            result.type === "menu"
              ? result.data as Message["menu"]
              : undefined,

          cart:
            result.type === "cart"
              ? result.data as Message["cart"]
              : undefined,
        }
      ])
    } catch (error) {
      console.error("Agent request failed:", error)

      // Display an error message if the API request fails.
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ])
    } finally {
      setIsTyping(false)
    }
  }



  return (
    <main className="flex-1 flex flex-col bg-[#FCFCFA] min-w-0">

      {/* Chat Header */}
      <div className="h-16 border-b border-gray-100 flex items-center justify-between px-6 shrink-0">
        <div>
          <h2 className="font-semibold text-gray-900">
            AI Food Assistant
          </h2>
          <p className="text-xs text-gray-500">
            Tell me what you're craving today
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-green-700 text-sm">
            <Sparkles size={17} />
            <span>Genie AI</span>
          </div>

          <button
            onClick={() => setMessages([])}
            className="flex items-center gap-1.5 text-gray-400 hover:text-red-500 text-xs transition"
            title="Clear chat"
          >
            <Trash2 size={16} />
            Clear chat
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto px-6 py-8"
      >

        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center">

            <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center mb-5">
              <Sparkles size={28} className="text-green-800" />
            </div>

            <h2 className="text-2xl font-bold text-gray-900 text-center">
              What are you craving today?
            </h2>

            <p className="text-sm text-gray-500 mt-2 text-center max-w-md">
              Tell me your mood, budget, dietary preferences or
              anything you're hungry for. I'll find the perfect meal.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-8 max-w-lg w-full">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion.title}
                  onClick={() => sendMessage(suggestion.prompt)}
                  className="border border-gray-200 hover:border-green-400 rounded-xl p-4 text-left transition"
                >
                  <span className="text-xl">{suggestion.emoji}</span>
                  <p className="text-sm font-medium mt-2 text-gray-800">
                    {suggestion.title}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {suggestion.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : (


          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"
                  }`}
              >
                <div className={`flex flex-col gap-3 ${message.role === "user" ? "max-w-[80%]" : "w-full"
                  }`}>

                  {/* Message Bubble */}
                  {(
                    message.role === "user" ||
                    (
                      message.role === "assistant" &&
                      !(message.type === "restaurants" && message.restaurants?.length) &&
                      !(message.type === "menu" && message.menu?.dishes?.length) &&
                      !message.recommendations?.length
                    )
                  ) && (
                      <div
                        className={`w-fit max-w-[80%] rounded-2xl px-4 py-3 text-sm ${message.role === "user"
                          ? "bg-green-800 text-white rounded-br-sm self-end"
                          : "bg-white border border-gray-200 text-gray-800 rounded-bl-sm"
                          }`}
                      >

                        <div className="prose prose-sm max-w-none text-sm text-gray-800
  prose-table:border-collapse
  prose-th:border prose-th:border-gray-200
  prose-th:bg-gray-50 prose-th:px-3 prose-th:py-2
  prose-td:border prose-td:border-gray-200
  prose-td:px-3 prose-td:py-2
  prose-strong:text-gray-900
  prose-p:my-2
  prose-ul:my-2
  prose-ol:my-2">

                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {message.recommendations?.length
                              ? `Here are my top recommendations from ${message.recommendations[0].restaurant}:`
                              : message.content}
                          </ReactMarkdown>

                        </div>

                        <div className={`text-[10px] mt-2 ${message.role === "user" ? "text-green-100" : "text-gray-400"
                          }`}>
                          {message.timestamp}
                        </div>
                      </div>
                    )}



                  {/* Restaurant Cards */}
                  {message.role === "assistant" &&
                    message.type === "restaurants" &&
                    message.restaurants && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
                        {message.restaurants.slice(0, 5).map((restaurant) => (
                          <div
                            key={restaurant.restaurant_id}
                            className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                          >
                            <h3 className="font-semibold text-gray-900">
                              {restaurant.name}
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                              {restaurant.cuisine} · {restaurant.city}
                            </p>

                            <div className="mt-3 flex flex-wrap gap-2 text-sm">
                              <span className="rounded-full bg-yellow-50 px-2 py-1 text-yellow-700">
                                ⭐ {restaurant.rating}
                              </span>

                              <span className="rounded-full bg-gray-100 px-2 py-1 text-gray-600">
                                Price band: {restaurant.price_band}
                              </span>
                            </div>

                            <p className="mt-2 text-xs text-gray-400">
                              ID: {restaurant.restaurant_id}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                  {/* Recommendation Cards */}
                  {message.role === "assistant" &&
                    message.recommendations &&
                    message.recommendations.length > 0 && (
                      <div className="w-full mt-3">
                        <div className="mb-3">
                          <h3 className="text-base font-semibold text-gray-900">
                            Recommended for you
                          </h3>
                          <p className="text-sm text-gray-500">
                            Top dishes from {message.recommendations[0].restaurant}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {message.recommendations.map((dish) => (
                            <div
                              key={dish.dish_id}
                              className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-semibold text-gray-900">
                                  {dish.name}
                                </h4>
                                <span className="font-semibold text-gray-900">
                                  ₹{dish.price}
                                </span>
                              </div>

                              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                <span className="rounded-full bg-green-50 px-2 py-1 text-green-700">
                                  {dish.veg_type}
                                </span>

                                {dish.jain_friendly && (
                                  <span className="rounded-full bg-orange-50 px-2 py-1 text-orange-700">
                                    Jain friendly
                                  </span>
                                )}

                                <span className="rounded-full bg-yellow-50 px-2 py-1 text-yellow-700">
                                  ⭐ {dish.rating}
                                </span>
                              </div>

                              <p className="mt-2 text-xs text-gray-500">
                                Spice level: {dish.spice_level}/5 · Prep: {dish.prep_minutes} min
                              </p>

                              {dish.allergens.length > 0 && (
                                <p className="mt-2 text-xs text-red-600">
                                  Allergens: {dish.allergens.join(", ")}
                                </p>
                              )}

                              <button
                                onClick={() =>
                                  onAddToCart({
                                    id: dish.dish_id,
                                    name: dish.name,
                                    price: dish.price,
                                    emoji: dish.emoji,
                                    quantity: 1,
                                    color: dish.color,
                                  })
                                }
                                className="mt-4 w-full rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 transition-colors"
                              >
                                + Add to Cart
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Menu Cards */}
                  {message.role === "assistant" &&
                    message.type === "menu" &&
                    message.menu && (
                      <div className="w-full mt-3">
                        <div className="mb-3">
                          <h3 className="text-base font-semibold text-gray-900">
                            {message.menu.restaurant_name}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {message.menu.total_dishes} dishes available
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {message.menu.dishes.map((dish) => (
                            <div
                              key={dish.dish_id}
                              className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-semibold text-gray-900">
                                  {dish.name}
                                </h4>
                                <span className="font-semibold text-gray-900">
                                  ₹{dish.price}
                                </span>
                              </div>

                              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                <span className="rounded-full bg-green-50 px-2 py-1 text-green-700">
                                  {dish.veg_type}
                                </span>

                                {dish.jain_friendly && (
                                  <span className="rounded-full bg-orange-50 px-2 py-1 text-orange-700">
                                    Jain friendly
                                  </span>
                                )}

                                <span className="rounded-full bg-yellow-50 px-2 py-1 text-yellow-700">
                                  ⭐ {dish.rating}
                                </span>
                              </div>

                              <p className="mt-2 text-xs text-gray-500">
                                Spice level: {dish.spice_level}/5 · Prep: {dish.prep_minutes} min
                              </p>

                              {dish.allergens.length > 0 && (
                                <p className="mt-2 text-xs text-red-600">
                                  Allergens: {dish.allergens.join(", ")}
                                </p>
                              )}
                              <button
                                onClick={() =>
                                  onAddToCart({
                                    id: dish.dish_id,
                                    name: dish.name,
                                    price: dish.price,
                                    emoji: "🍽️",
                                    quantity: 1,
                                    color: "bg-orange-100",
                                  })
                                }
                                className="mt-4 w-full rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 transition-colors"
                              >
                                + Add to Cart
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Cart Cards */}
                  {message.role === "assistant" &&
                    message.type === "cart" &&
                    message.cart && (
                      <div className="w-full mt-3">
                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">

                          <div className="mb-4 flex items-center justify-between">
                            <h3 className="font-semibold text-gray-900">
                              Your Cart
                            </h3>
                            <span className="text-sm text-gray-500">
                              {message.cart.total_items} items
                            </span>
                          </div>

                          {message.cart.items.length === 0 ? (
                            <p className="text-sm text-gray-500">
                              Your cart is empty.
                            </p>
                          ) : (
                            <div className="space-y-3">
                              {message.cart.items.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3"
                                >
                                  <div>
                                    <p className="font-medium text-gray-900">
                                      {item.dish_name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      ₹{item.unit_price} × {item.quantity}
                                    </p>
                                  </div>

                                  <span className="font-semibold text-gray-900">
                                    ₹{item.subtotal}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-3">
                            <span className="font-semibold text-gray-900">
                              Total Amount
                            </span>
                            <span className="text-lg font-bold text-orange-600">
                              ₹{message.cart.total_amount}
                            </span>
                          </div>

                        </div>
                      </div>
                    )}



                </div>
              </div>
            ))}



            {isTyping && (
              <div className="flex justify-start animate-in fade-in duration-300">
                <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-green-600 animate-bounce [animation-delay:-0.3s]" />
                      <span className="h-2 w-2 rounded-full bg-green-600 animate-bounce [animation-delay:-0.15s]" />
                      <span className="h-2 w-2 rounded-full bg-green-600 animate-bounce" />
                    </div>

                    <span className="text-xs text-gray-500 font-medium">
                      Genie is thinking...
                    </span>
                  </div>

                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Suggestion Chips */}
      <div className="max-w-3xl mx-auto flex flex-wrap gap-2 px-6 mb-3">
        {[
          { label: "🌶️ Something spicy", prompt: "Recommend exactly 3 spicy dishes from actual menus." },
          { label: "🥗 Healthy food", prompt: "Recommend exactly 3 healthy dishes from actual menus." },
          { label: "💰 Under ₹200", prompt: "Recommend exactly 3 dishes priced at or below ₹200." },
          { label: "🍽️ Surprise me", prompt: "Choose a restaurant and recommend exactly 3 dishes from its menu." },
        ].map((suggestion) => (
          <button
            key={suggestion.label}
            onClick={() => sendMessage(suggestion.prompt)}
            className="px-3 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-full hover:border-green-700 hover:text-green-800 hover:bg-green-50 transition"
          >
            {suggestion.label}
          </button>
        ))}
      </div>


      {/* Message Input */}
      <div className="px-6 pb-6 shrink-0">
        <div className="max-w-3xl mx-auto border border-gray-200 rounded-2xl bg-white shadow-sm p-3">

          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault()
                sendMessage(input)
              }
            }}
            placeholder="Ask Genie what you'd like to eat..."
            rows={2}
            className="w-full resize-none outline-none text-sm text-gray-800 placeholder:text-gray-400 px-2 py-1"
          />

          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-3 text-gray-400">
              <button className="hover:text-green-700">
                <Paperclip size={19} />
              </button>
              <button className="hover:text-green-700">
                <Mic size={19} />
              </button>
              <span className="text-xs hidden sm:inline">
                Press Enter to send · Shift + Enter for new line
              </span>
            </div>

            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim()}
              className="bg-green-800 hover:bg-green-900 disabled:opacity-40 disabled:cursor-not-allowed text-white p-2 rounded-xl transition"
            >
              <ArrowUp size={19} />
            </button>
          </div>

        </div>
      </div>
    </main>
  )
}

export default ChatArea
