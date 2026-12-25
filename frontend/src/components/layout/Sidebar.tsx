
import {
  Plus,
  MessageSquare,
  Clock,
  Settings,
  HelpCircle,
  Utensils,
} from "lucide-react"

type SidebarProps = {
  activeView: "chat" | "orders" | "preferences" | "settings"
  onNewChat: () => void
  onShowChat: () => void
  onShowOrders: () => void
  onShowPreferences: () => void
  onShowSettings: () => void
}

function Sidebar({
  activeView,
  onNewChat,
  onShowChat,
  onShowOrders,
  onShowPreferences,
  onShowSettings,
}: SidebarProps) {
  return (
    <aside className="w-64 h-full bg-[#F7F8F5] border-r border-gray-200 flex flex-col p-4">

    <button
    onClick={onNewChat}
    className="w-full flex items-center justify-center gap-2 bg-green-800 hover:bg-green-900 text-white rounded-xl py-3 font-medium transition"
    >
    <Plus size={18} />
    New Chat
    </button>

    {/* Navigation Menu */}
    <div className="mt-10 pt-5 border-t border-gray-200">

    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">
        Menu
    </p>

    <button
    onClick={onShowChat}
    className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
        activeView === "chat"
        ? "bg-green-100 text-green-900"
        : "text-gray-600 hover:bg-gray-100"
    }`}
    >
    <MessageSquare size={18} />
    Chat Assistant
    </button>

</div>
    <button
    onClick={onShowOrders}
    className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm mt-1 transition ${
        activeView === "orders"
        ? "bg-green-100 text-green-900 font-medium"
        : "text-gray-600 hover:bg-gray-100"
    }`}
    >
    <Clock size={18} />
    Recent Orders
    </button>



        <div className="mt-8">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-3">
            Menu
        </p>

        <button
        onClick={onShowPreferences}
        className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
            activeView === "preferences"
            ? "bg-green-100 text-green-900 font-medium"
            : "text-gray-600 hover:bg-gray-100"
        }`}
        >
        <Utensils size={18} />
        Food Preferences
        </button>

        <button
        onClick={onShowSettings}
        className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
            activeView === "settings"
            ? "bg-green-100 text-green-900 font-medium"
            : "text-gray-600 hover:bg-gray-100"
        }`}
        >
        <Settings size={18} />
        Settings
        </button>

      </div>

      <div className="mt-auto border-t border-gray-200 pt-4">
        <button className="w-full flex items-center gap-3 text-gray-500 hover:bg-gray-100 rounded-lg px-3 py-2.5 text-sm">
          <HelpCircle size={18} />
          Help & Support
        </button>

        <div className="mt-4 flex items-center gap-3 p-2">
          <div className="w-9 h-9 rounded-full bg-green-200 flex items-center justify-center text-green-900 font-bold">
            G
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-800">
              Guest User
            </p>
            <p className="text-xs text-gray-500">
              Food explorer
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
