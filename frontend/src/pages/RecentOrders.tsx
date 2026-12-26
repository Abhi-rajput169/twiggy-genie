
import { useEffect, useState } from "react"
import { Clock, CheckCircle2, Package, RotateCcw } from "lucide-react"

import type { CartItem } from "../App"
import {
  getOrderHistory,
  trackOrder,
  cancelOrder,
  type Order,
  type TrackOrderResponse,
} from "../services/orders"

type RecentOrdersProps = {
  onReorder: (items: CartItem[]) => void
}

function RecentOrders({ onReorder }: RecentOrdersProps) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [trackingOrderId, setTrackingOrderId] = useState<number | null>(null)
  const [trackingResult, setTrackingResult] = useState<TrackOrderResponse | null>(null)
  const [trackingError, setTrackingError] = useState("")
  const [cancellingOrderId, setCancellingOrderId] = useState<number | null>(null)
  const [cancelMessage, setCancelMessage] = useState("")

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true)
        setError("")
        const data = await getOrderHistory()
        setOrders(data)
      } catch (err) {
        console.error("Failed to fetch orders:", err)
        setError("Unable to load your orders. Please try again.")
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [])

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })

  const formatStatus = (status: string) =>
    status.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, char => char.toUpperCase())

  const handleReorder = (order: Order) => {
    const items: CartItem[] = order.items.map((item) => ({
      id: item.dish_id,
      name: item.dish_name,
      price: item.unit_price,
      emoji: "🍽️",
      quantity: item.quantity,
      color: "bg-orange-100",
    }))

    onReorder(items)
  }
  const handleTrackOrder = async (orderId: number) => {
    try {
      setTrackingOrderId(orderId)
      setTrackingResult(null)
      setTrackingError("")

      const result = await trackOrder(orderId)
      setTrackingResult(result)
    } catch (error) {
      console.error("Order tracking failed:", error)
      setTrackingError("Unable to track this order. Please try again.")
    } finally {
      setTrackingOrderId(null)
    }
  }


  const handleCancelOrder = async (orderId: number) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel order #${orderId}?`
    )

    if (!confirmed) return

    try {
      setCancellingOrderId(orderId)
      setCancelMessage("")

      const result = await cancelOrder(orderId)

      setCancelMessage(result.message)

      const updatedOrders = await getOrderHistory()
      setOrders(updatedOrders)
    } catch (error) {
      console.error("Order cancellation failed:", error)
      setCancelMessage(
        error instanceof Error
          ? error.message
          : "Unable to cancel this order."
      )
    } finally {
      setCancellingOrderId(null)
    }
  }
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

        {loading && (
          <p className="text-sm text-gray-500">Loading your orders...</p>
        )}

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        {!loading && !error && orders.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
            <Package size={32} className="mx-auto text-gray-400 mb-3" />
            <p className="font-medium text-gray-800">No orders yet</p>
            <p className="text-sm text-gray-500 mt-1">
              Your previous orders will appear here.
            </p>
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-5">
            {orders.map((order) => {
              const delivered = order.status.toLowerCase() === "delivered"

              return (
                <div
                  key={order.order_id}
                  className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h2 className="font-semibold text-gray-900">
                        Restaurant {order.restaurant_id}
                      </h2>
                      <p className="text-xs text-gray-500 mt-1">
                        Order #{order.order_id}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDate(order.created_at)}
                      </p>
                    </div>

                    <span className={`flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-full ${delivered
                      ? "bg-green-100 text-green-700"
                      : "bg-orange-100 text-orange-700"
                      }`}>
                      {delivered ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <Clock size={14} />
                      )}
                      {formatStatus(order.status)}
                    </span>
                  </div>

                  <div className="border-t border-gray-100 my-5" />

                  <div className="flex items-start gap-3">
                    <Package size={18} className="text-gray-400 mt-0.5" />
                    <div>
                      {order.items.map((item) => (
                        <p key={item.dish_id} className="text-sm text-gray-600 mb-1">
                          🍽️ {item.dish_name} × {item.quantity}
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-gray-100 my-5" />


                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500">Total Amount</p>
                      <p className="font-bold text-gray-900 mt-1">
                        ₹{order.total_amount}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTrackOrder(order.order_id)}
                        disabled={trackingOrderId === order.order_id}
                        className="px-4 py-2 rounded-lg border border-blue-600 text-blue-700 text-sm font-medium hover:bg-blue-50 transition disabled:opacity-50"
                      >
                        {trackingOrderId === order.order_id ? "Tracking..." : "Track Order"}
                      </button>

                      {order.status.toLowerCase() === "placed" && (
                        <button
                          onClick={() => handleCancelOrder(order.order_id)}
                          disabled={cancellingOrderId === order.order_id}
                          className="px-4 py-2 rounded-lg border border-red-600 text-red-700 text-sm font-medium hover:bg-red-50 transition disabled:opacity-50"
                        >
                          {cancellingOrderId === order.order_id
                            ? "Cancelling..."
                            : "Cancel Order"}
                        </button>
                      )}

                      <button
                        onClick={() => handleReorder(order)}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-green-600 text-green-700 text-sm font-medium hover:bg-green-50 transition"
                      >
                        <RotateCcw size={15} />
                        Reorder
                      </button>
                    </div>
                  </div>

                  {trackingResult?.order_id === order.order_id && (
                    <div className="mt-4 rounded-lg bg-blue-50 border border-blue-100 p-4">
                      <p className="text-sm font-semibold text-blue-900">
                        Order Status: {formatStatus(trackingResult.status)}
                      </p>
                      <p className="text-sm text-blue-700 mt-1">
                        {trackingResult.message}
                      </p>
                    </div>
                  )}

                  {trackingError && trackingOrderId === null && (
                    <p className="text-sm text-red-600 mt-3">{trackingError}</p>
                  )}

                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}

export default RecentOrders
