import type { Message, CartItem, RecommendationItem } from "../../App"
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

type ChatAreaProps = {
  messages: Message[]
  setMessages: Dispatch<SetStateAction<Message[]>>
  onAddToCart: (item: CartItem) => void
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

function ChatArea({ messages, setMessages, onAddToCart }: ChatAreaProps) {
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


  function sendMessage(message: string) {
    const trimmedMessage = message.trim()

const prompt = trimmedMessage.toLowerCase()


let recommendedFoods: RecommendationItem[] = [
  {
    id: 3,
    name: "Paneer Butter Masala",
    price: 220,
    emoji: "🥘",
    quantity: 1,
    color: "bg-orange-100",
    restaurant: "Punjabi Tadka",
    rating: 4.5,
    deliveryTime: "25-30 min",
  },
  {
    id: 4,
    name: "Masala Dosa",
    price: 120,
    emoji: "🥞",
    quantity: 1,
    color: "bg-yellow-100",
    restaurant: "South Spice",
    rating: 4.3,
    deliveryTime: "20-25 min",
  },
  {
    id: 5,
    name: "Veg Biryani",
    price: 200,
    emoji: "🍚",
    quantity: 1,
    color: "bg-green-100",
    restaurant: "Biryani House",
    rating: 4.6,
    deliveryTime: "30-35 min",
  },
]

if (prompt.includes("spicy")) {
  recommendedFoods = [
    {
      id: 6,
      name: "Schezwan Noodles",
      price: 160,
      emoji: "🍜",
      quantity: 1,
      color: "bg-red-100",
      restaurant: "Chinese Corner",
      rating: 4.4,
      deliveryTime: "25-30 min",
    },
    {
      id: 7,
      name: "Paneer Tikka",
      price: 180,
      emoji: "🧀",
      quantity: 1,
      color: "bg-orange-100",
      restaurant: "Punjabi Tadka",
      rating: 4.5,
      deliveryTime: "25-30 min",
    },
    {
      id: 8,
      name: "Chilli Potato",
      price: 140,
      emoji: "🥔",
      quantity: 1,
      color: "bg-yellow-100",
      restaurant: "Food Junction",
      rating: 4.2,
      deliveryTime: "20-25 min",
    },
  ]
} else if (prompt.includes("healthy")) {
  recommendedFoods = [
    {
      id: 9,
      name: "Veg Salad",
      price: 130,
      emoji: "🥗",
      quantity: 1,
      color: "bg-green-100",
      restaurant: "Healthy Bites",
      rating: 4.7,
      deliveryTime: "20-25 min",
    },
    {
      id: 10,
      name: "Sprouts Bowl",
      price: 100,
      emoji: "🥣",
      quantity: 1,
      color: "bg-yellow-100",
      restaurant: "Fresh Kitchen",
      rating: 4.3,
      deliveryTime: "15-20 min",
    },
    {
      id: 11,
      name: "Paneer Salad",
      price: 180,
      emoji: "🥗",
      quantity: 1,
      color: "bg-orange-100",
      restaurant: "Healthy Bites",
      rating: 4.6,
      deliveryTime: "25-30 min",
    },
  ]
} else if (
  prompt.includes("budget") ||
  prompt.includes("cheap") ||
  prompt.includes("under 200")
) {
  recommendedFoods = [
    {
      id: 12,
      name: "Masala Dosa",
      price: 120,
      emoji: "🥞",
      quantity: 1,
      color: "bg-yellow-100",
      restaurant: "South Spice",
      rating: 4.3,
      deliveryTime: "20-25 min",
    },
    {
      id: 13,
      name: "Veg Sandwich",
      price: 90,
      emoji: "🥪",
      quantity: 1,
      color: "bg-green-100",
      restaurant: "Sandwich Hub",
      rating: 4.1,
      deliveryTime: "15-20 min",
    },
    {
      id: 14,
      name: "Veg Fried Rice",
      price: 150,
      emoji: "🍚",
      quantity: 1,
      color: "bg-orange-100",
      restaurant: "Chinese Corner",
      rating: 4.4,
      deliveryTime: "25-30 min",
    },
  ]
}



    if (!trimmedMessage) return


    setMessages((previous) => [
    ...previous,
    {
        role: "assistant",
        content: "I found something delicious for you! Here's my recommendation. 😋",
        timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        }),
        recommendations: recommendedFoods,
    },
    ])


    setInput("")
    setIsTyping(true)
    // Temporary mock response.
    setTimeout(() => {
    setMessages((previous) => [
        ...previous,
    {
    role: "assistant",
    content: "I'm on it! I'll help you find the perfect meal. 🍽️",
    timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    }),
    },
    ])

    setIsTyping(false)
    }, 1200)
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

            <div className="grid grid-cols-2 gap-3 mt-8 max-w-lg w-full">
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
      className={`flex ${
        message.role === "user" ? "justify-end" : "justify-start"
      }`}
    >
      <div className={`flex flex-col gap-3 ${
        message.role === "user" ? "max-w-[80%]" : "w-full"
      }`}>

        {/* Message Bubble */}
        <div
          className={`w-fit max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
            message.role === "user"
              ? "bg-green-800 text-white rounded-br-sm self-end"
              : "bg-white border border-gray-200 text-gray-800 rounded-bl-sm"
          }`}
        >
          <div>{message.content}</div>
          <div className={`text-[10px] mt-2 ${
            message.role === "user" ? "text-green-100" : "text-gray-400"
          }`}>
            {message.timestamp}
          </div>
        </div>

        {/* Recommendation Grid */}
        {message.role === "assistant" && message.recommendations && (
          <div className="grid grid-cols-2 gap-3 w-full">
            {message.recommendations.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-gray-200 rounded-2xl shadow-sm p-3 flex gap-3 min-w-0"
              >
                <div className="w-16 h-16 shrink-0 bg-orange-50 rounded-xl flex items-center justify-center text-3xl">
                  {item.emoji}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 text-sm">
                    {item.name}
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                {item.restaurant}
                </p>

                <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="text-xs bg-yellow-50 text-yellow-700 px-2 py-1 rounded-md font-medium">
                    ⭐ {item.rating}
                </span>

                <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-md font-medium">
                    🕒 {item.deliveryTime}
                </span>
                </div>

                  <div className="flex items-center justify-between gap-2 mt-3">
                    <span className="font-bold text-green-800">
                      ₹{item.price}
                    </span>

                    <button
                      onClick={() =>
                        onAddToCart({ ...item, quantity: 1 })
                      }
                        className="bg-green-800 hover:bg-lime-500 hover:text-green-950 hover:scale-110 hover:shadow-lg active:scale-95 text-white text-xs font-bold px-4 py-2 rounded-lg transition-all duration-300 ease-in-out cursor-pointer">
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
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
            { label: "🌶️ Something spicy", prompt: "Suggest something spicy" },
            { label: "🥗 Healthy food", prompt: "Suggest healthy food" },
            { label: "💰 Under ₹200", prompt: "Suggest food under 200" },
            { label: "🍽️ Surprise me", prompt: "Surprise me with something delicious" },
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
