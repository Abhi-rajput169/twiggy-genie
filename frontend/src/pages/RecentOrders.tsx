
import { Clock, CheckCircle2, Package, RotateCcw } from "lucide-react"

import type { CartItem } from "../App"

type RecentOrdersProps = {
  onReorder: (items: CartItem[]) => void
}

function RecentOrders({ onReorder }: RecentOrdersProps) {
  const orders = [
    {
      id: "TWG-2026125",
      restaurant: "Punjabi Tadka",
      items: [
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
],
      total: 305,
      date: "25 Dec 2026",
      status: "Delivered",
    },
    {
      id: "TWG-2026124",
      restaurant: "South Spice",
      items: [
  {
    id: 3,
    name: "Masala Dosa",
    price: 160,
    emoji: "🥞",
    quantity: 1,
    color: "bg-yellow-100",
  },
  {
    id: 4,
    name: "Filter Coffee",
    price: 50,
    emoji: "☕",
    quantity: 1,
    color: "bg-amber-100",
  },
],
      total: 210,
      date: "24 Dec 2026",
      status: "Preparing",
    },
  ]

  return (
    <main className="flex-1 min-w-0 overflow-y-auto bg-[#FCFCFA] p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Recent Orders
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Track your orders and view your previous purchases.
          </p>
        </div>

        <div className="space-y-5">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
            >
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h2 className="font-semibold text-gray-900">
                    {order.restaurant}
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Order #{order.id}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {order.date}
                  </p>
                </div>

                <span className={`flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-full ${
                  order.status === "Delivered"
                    ? "bg-green-100 text-green-700"
                    : "bg-orange-100 text-orange-700"
                }`}>
                  {order.status === "Delivered" ? (
                    <CheckCircle2 size={14} />
                  ) : (
                    <Clock size={14} />
                  )}
                  {order.status}
                </span>
              </div>

              <div className="border-t border-gray-100 my-5" />

              <div className="flex items-start gap-3">
                <Package size={18} className="text-gray-400 mt-0.5" />
                <div>
                {order.items.map((item) => (
                <p key={item.id} className="text-sm text-gray-600 mb-1">
                    {item.emoji} {item.name} × {item.quantity}
                </p>
                ))}
                </div>
              </div>

              <div className="border-t border-gray-100 my-5" />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Total Amount</p>
                  <p className="font-bold text-gray-900 mt-1">
                    ₹{order.total}
                  </p>
                </div>

                <button
                    onClick={() => onReorder(order.items)}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-green-600 text-green-700 text-sm font-medium hover:bg-green-50 transition"
                    >
                  <RotateCcw size={15} />
                  Reorder
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}

export default RecentOrders
