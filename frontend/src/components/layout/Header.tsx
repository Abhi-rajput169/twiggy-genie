
import { Utensils, ShoppingBag, CircleUserRound, Menu } from "lucide-react"
type HeaderProps = {
  onCartClick: () => void
  onMenuClick: () => void
}

function Header({ onCartClick, onMenuClick }: HeaderProps) {
  return (
    <header className="h-16 border-b border-gray-200 bg-white px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
        onClick={onMenuClick}
        className="md:hidden text-gray-700"
        aria-label="Open navigation menu"
        >
        <Menu size={24} />
        </button>
        <div className="bg-green-800 text-white p-2 rounded-xl">
          <Utensils size={22} />
        </div>

        <div>
          <h1 className="text-xl font-bold text-green-950">
            Twiggy Genie
          </h1>
          <p className="text-xs text-gray-500">
            Your AI food companion
          </p>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="hidden sm:flex items-center gap-2 text-sm text-green-700">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          Online
        </div>

        <button
          onClick={onCartClick}
          className="text-gray-600 hover:text-green-800 transition"
          aria-label="Open cart"
        >
          <ShoppingBag size={21} />
        </button>

        <CircleUserRound size={23} className="text-gray-600" />
      </div>
    </header>
  )
}

export default Header
