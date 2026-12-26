import { previewOrder, placeOrder } from "../../services/orders"
import type { CartItem } from "../../App"
import type { Dispatch, SetStateAction } from "react"
import { useState } from "react"
import {
  getCart,
  updateCartItem,
  removeCartItem,
} from "../../services/cart"
import {
  Plus,
  Minus,
  Trash2,
  MapPin,
  Clock,
  ShoppingBag,
} from "lucide-react"

type CartPanelProps = {
  items: CartItem[]
  setItems: Dispatch<SetStateAction<CartItem[]>>
  onContinueShopping: () => void
}

function CartPanel({ items, setItems, onContinueShopping }: CartPanelProps) {
  const [showOrderPreview, setShowOrderPreview] = useState(false)
  const [orderConfirmed, setOrderConfirmed] = useState(false)
  const [confirmationId, setConfirmationId] = useState<string | null>(null)
  const [isPreviewLoading, setIsPreviewLoading] = useState(false)
  const [orderError, setOrderError] = useState("")
  const [placedOrder, setPlacedOrder] = useState<{
    order_id: number
    status: string
    total_amount: number
    message: string
  } | null>(null)
  const [requiresAdditionalConfirmation, setRequiresAdditionalConfirmation] = useState(false)
  const handleReviewOrder = async () => {
    try {
      setIsPreviewLoading(true)
      setOrderError("")

      const preview = await previewOrder()

      setConfirmationId(preview.confirmation_id)
      setRequiresAdditionalConfirmation(
        preview.requires_additional_confirmation
      )
      setShowOrderPreview(true)

      console.log("Order preview:", preview)
    } catch (error) {
      console.error("Order preview failed:", error)
      setOrderError("Unable to preview your order. Please try again.")
    } finally {
      setIsPreviewLoading(false)
    }
  }
  const handleConfirmOrder = async () => {
    if (!confirmationId) {
      setOrderError("Order confirmation expired. Please review again.")
      return
    }

    if (requiresAdditionalConfirmation) {
      const approved = window.confirm(
        "This is a high-value order. Do you want to proceed with placing it?"
      )

      if (!approved) return
    }

    try {
      setOrderError("")

      const result = await placeOrder({
        confirmation_id: confirmationId,
        high_value_confirmed: requiresAdditionalConfirmation,
      })

      setPlacedOrder(result)
      setOrderConfirmed(true)
      setShowOrderPreview(false)
      setConfirmationId(null)
      setRequiresAdditionalConfirmation(false)

      console.log("Order placed:", result)
    } catch (error) {
      console.error("Order placement failed:", error)
      setOrderError(
        error instanceof Error ? error.message : "Failed to place order."
      )
    }
  }
  const refreshCart = async () => {
    const cart = await getCart()

    setItems(
      cart.items.map((item) => ({
        id: item.id,
        name: item.dish_name,
        price: item.unit_price,
        emoji: "🍽️",
        quantity: item.quantity,
        color: "bg-orange-100",
      }))
    )
  }

  const updateQuantity = async (
    id: string | number,
    change: number
  ) => {
    try {
      const item = items.find((item) => item.id === id)
      if (!item) return

      const newQuantity = item.quantity + change

      if (newQuantity <= 0) {
        await removeCartItem(Number(id))
      } else {
        await updateCartItem(Number(id), newQuantity)
      }

      await refreshCart()
    } catch (error) {
      console.error("Failed to update cart quantity:", error)
    }
  }

  const removeItem = async (id: string | number) => {
    try {
      await removeCartItem(Number(id))
      await refreshCart()
    } catch (error) {
      console.error("Failed to remove cart item:", error)
    }
  }


  const itemTotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  const deliveryFee = items.length > 0 ? 30 : 0
  const taxes = Math.round(itemTotal * 0.05)
  const grandTotal = itemTotal + deliveryFee + taxes

  const itemCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  )

  return (
    <>
      <aside className="w-80 bg-white border-l border-gray-200 flex flex-col h-full">

        {/* Cart Header */}
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900 text-lg">
              Your Cart
            </h2>

            <span className="text-xs bg-green-100 text-green-800 px-2.5 py-1 rounded-full font-medium">
              {itemCount} items
            </span>
          </div>

          <p className="text-xs text-gray-500 mt-1">
            Delicious choices, just for you
          </p>
        </div>

        {/* Restaurant */}
        <div className="px-5 py-4 border-b border-gray-100">
          <p className="text-xs text-gray-500 mb-1">
            ORDERING FROM
          </p>

          <h3 className="font-semibold text-gray-800">
            Punjabi Tadka
          </h3>

          <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
            <Clock size={13} />
            25–30 min delivery
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">

          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">

              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-5">
                <ShoppingBag size={34} className="text-green-700" />
              </div>

              <h3 className="font-bold text-gray-800 text-base">
                Your cart is waiting!
              </h3>

              <p className="text-xs text-gray-500 mt-2 leading-relaxed max-w-[220px]">
                Looks like you haven't added anything yet. Let Genie find something delicious for you!
              </p>

              <button
                onClick={onContinueShopping}
                className="mt-5 bg-green-800 hover:bg-green-900 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 hover:scale-105"
              >
                Explore Food
              </button>

            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex gap-3">

                <div className={`w-12 h-12 ${item.color} rounded-xl flex items-center justify-center text-2xl shrink-0`}>
                  {item.emoji}
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-gray-800">
                    {item.name}
                  </h4>

                  <p className="text-xs text-gray-500 mt-1">
                    ₹{item.price}
                  </p>

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-2 py-1">

                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="text-gray-600 hover:text-red-600 hover:bg-red-50 active:scale-90 p-1.5 rounded-md transition-all duration-200 cursor-pointer"
                      >
                        <Minus size={13} />
                      </button>

                      <span className="text-xs font-medium">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="text-green-700 hover:text-green-900 hover:bg-green-100 active:scale-90 p-1.5 rounded-md transition-all duration-200 cursor-pointer"
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-gray-400 hover:text-red-600 hover:bg-red-50 active:scale-90 p-2 rounded-lg transition-all duration-200 cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 size={15} />
                    </button>

                  </div>
                </div>
              </div>
            ))
          )}

        </div>

        {/* Delivery Address */}
        <div className="px-5 py-4 border-t border-gray-100">
          <div className="flex items-center gap-2 text-gray-700">
            <MapPin size={16} className="text-green-700" />

            <span className="text-sm font-medium">
              Delivery Address
            </span>
          </div>

          <p className="text-xs text-gray-500 mt-1 ml-6">
            Indiranagar, Bengaluru
          </p>
        </div>

        {/* Bill Summary */}
        <div className="p-5 border-t border-gray-100">
          <h3 className="font-semibold text-sm text-gray-800 mb-3">
            Bill Details
          </h3>

          <div className="space-y-2 text-sm">

            <div className="flex justify-between text-gray-500">
              <span>Item total</span>
              <span>₹{itemTotal}</span>
            </div>

            <div className="flex justify-between text-gray-500">
              <span>Delivery fee</span>
              <span>₹{deliveryFee}</span>
            </div>

            <div className="flex justify-between text-gray-500">
              <span>Taxes</span>
              <span>₹{taxes}</span>
            </div>

            <div className="border-t border-dashed border-gray-200 pt-3 mt-3 flex justify-between font-bold text-gray-900">
              <span>Total</span>
              <span>₹{grandTotal}</span>
            </div>

          </div>

          <button
            onClick={handleReviewOrder}
            disabled={items.length === 0 || isPreviewLoading}
            className="w-full bg-green-800 hover:bg-lime-500 hover:text-green-950 hover:scale-[1.02] hover:shadow-lg active:scale-95 disabled:bg-gray-300 disabled:text-white disabled:cursor-not-allowed text-white rounded-xl py-3 mt-5 font-semibold text-sm transition-all duration-300 ease-in-out cursor-pointer"
          >
            {isPreviewLoading ? "Preparing Preview..." : `Review Order · ₹${grandTotal}`}
          </button>
          {orderError && (
            <p className="text-red-500 text-xs mt-2">{orderError}</p>
          )}
        </div>

      </aside>

      {showOrderPreview && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 animate-in zoom-in-95 duration-300">

            {/* Modal Header */}
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Review Your Order
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Please check everything before confirming.
                </p>
              </div>

              <button
                onClick={() => setShowOrderPreview(false)}
                className="text-gray-400 hover:text-gray-700 text-xl"
              >
                ✕
              </button>
            </div>

            {/* Order Items */}
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{item.emoji}</span>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        Qty: {item.quantity}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-gray-800">
                    ₹{item.price * item.quantity}
                  </p>
                </div>
              ))}
            </div>

            {/* Delivery Details */}
            <div className="border-t border-gray-100 mt-5 pt-4">
              <p className="text-xs text-gray-500">DELIVERING TO</p>
              <p className="text-sm font-medium text-gray-800 mt-1">
                Indiranagar, Bengaluru
              </p>
            </div>

            {/* Bill Summary */}
            <div className="border-t border-gray-100 mt-4 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Item total</span>
                <span>₹{itemTotal}</span>
              </div>

              <div className="flex justify-between text-sm text-gray-500">
                <span>Delivery fee</span>
                <span>₹{deliveryFee}</span>
              </div>

              <div className="flex justify-between text-sm text-gray-500">
                <span>Taxes</span>
                <span>₹{taxes}</span>
              </div>

              <div className="border-t border-dashed border-gray-200 pt-3 flex justify-between font-bold text-gray-900">
                <span>Grand Total</span>
                <span>₹{grandTotal}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowOrderPreview(false)}
                className="flex-1 border border-gray-200 text-gray-700 rounded-xl py-3 text-sm font-semibold hover:bg-gray-100 hover:border-gray-300 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                Back to Cart
              </button>

              <button
                onClick={handleConfirmOrder}
                className="flex-1 bg-green-800 hover:bg-lime-500 hover:text-green-950 hover:shadow-lg hover:scale-[1.03] active:scale-95 text-white rounded-xl py-3 text-sm font-semibold transition-all duration-300 ease-in-out cursor-pointer"
              >
                Confirm Order
              </button>
            </div>

            <p className="text-[10px] text-gray-400 text-center mt-3">
              Demo preview · Order placement will be connected later
            </p>
          </div>
        </div>
      )}
      {orderConfirmed && (
        <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-7 text-center animate-in zoom-in-95 duration-300">
            {/* Success Icon */}
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <span className="text-4xl">✓</span>
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              {placedOrder?.status === "CONFIRMED"
                ? "Order Confirmed!"
                : "Order Placed!"}
            </h2>

            <p className="text-sm text-gray-500 mt-2">
              {placedOrder?.message || "Your delicious food is getting ready."}
            </p>

            {/* Order Details */}
            <div className="bg-gray-50 rounded-xl p-4 mt-6 text-left space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Order ID</span>
                <span className="font-semibold text-gray-800">
                  #{placedOrder?.order_id ?? "—"}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Order Status</span>
                <span className="font-semibold text-green-700">
                  {placedOrder?.status ?? "—"}
                </span>
              </div>

              <div className="border-t border-gray-200 pt-3 flex justify-between">
                <span className="font-semibold text-gray-800">Total Paid</span>
                <span className="font-bold text-gray-900">
                  ₹{placedOrder?.total_amount ?? 0}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setOrderConfirmed(false)
                setItems([])
              }}
              className="w-full bg-green-800 hover:bg-green-900 text-white rounded-xl py-3 mt-6 font-semibold text-sm"
            >
              Continue Shopping
            </button>

            <p className="text-xs text-gray-400 mt-3">
              Thank you for ordering with Twiggy Genie!
            </p>
          </div>
        </div>
      )}
    </>
  )
}

export default CartPanel


