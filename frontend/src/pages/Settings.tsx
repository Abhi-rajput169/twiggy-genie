

import { Bell, Moon, Shield, User, Settings as SettingsIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { updateProfile, getCurrentUser } from "../services/auth"

function Settings() {
  const [notifications, setNotifications] = useState(true)
  const [darkMode, setDarkMode] = useState(false)
  const [privacy, setPrivacy] = useState(true)
  const [deliveryAddress, setDeliveryAddress] = useState("")
  const [savingAddress, setSavingAddress] = useState(false)
  const [addressMessage, setAddressMessage] = useState("")
  useEffect(() => {
  const loadAddress = async () => {
    try {
      const user = await getCurrentUser()
      setDeliveryAddress(user.delivery_address || "")
    } catch (error) {
      console.error("Failed to load delivery address:", error)
    }
  }

  loadAddress()
}, [])


  const handleSaveAddress = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!deliveryAddress.trim()) {
      setAddressMessage("Please enter your delivery address.")
      return
    }

    try {
      setSavingAddress(true)
      setAddressMessage("")

      await updateProfile({
        delivery_address: deliveryAddress.trim(),
      })

      setAddressMessage("Delivery address saved successfully!")
    } catch (error) {
      console.error("Failed to save address:", error)
      setAddressMessage("Failed to save address. Please try again.")
    } finally {
      setSavingAddress(false)
    }
  }
  return (
    <main className="flex-1 min-w-0 overflow-y-auto bg-[#FCFCFA] p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Settings
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Manage your account and application preferences.
          </p>
        </div>

        {/* Notification Settings */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Bell size={20} className="text-blue-700" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                Notifications
              </h2>
              <p className="text-xs text-gray-500">
                Manage your order and app notifications.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-800">
                Push Notifications
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Receive updates about your orders.
              </p>
            </div>

            <button
              onClick={() => setNotifications(!notifications)}
              className={`w-12 h-6 rounded-full transition relative ${notifications ? "bg-green-600" : "bg-gray-300"
                }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition ${notifications ? "left-7" : "left-1"
                  }`}
              />
            </button>
          </div>
        </section>

        {/* Appearance Settings */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Moon size={20} className="text-purple-700" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                Appearance
              </h2>
              <p className="text-xs text-gray-500">
                Customize how Twiggy Genie looks.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-800">
                Dark Mode
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Switch between light and dark appearance.
              </p>
            </div>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`w-12 h-6 rounded-full transition relative ${darkMode ? "bg-green-600" : "bg-gray-300"
                }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition ${darkMode ? "left-7" : "left-1"
                  }`}
              />
            </button>
          </div>
        </section>

        {/* Privacy Settings */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-green-100 rounded-lg">
              <Shield size={20} className="text-green-700" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                Privacy & Security
              </h2>
              <p className="text-xs text-gray-500">
                Control how your information is used.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-800">
                Personalized Recommendations
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Allow Twiggy Genie to use your preferences for recommendations.
              </p>
            </div>

            <button
              onClick={() => setPrivacy(!privacy)}
              className={`w-12 h-6 rounded-full transition relative ${privacy ? "bg-green-600" : "bg-gray-300"
                }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition ${privacy ? "left-7" : "left-1"
                  }`}
              />
            </button>
          </div>
        </section>

        {/* Delivery Address */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-green-100 rounded-lg">
              <User size={20} className="text-green-700" />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900">
                Delivery Address
              </h2>
              <p className="text-xs text-gray-500">
                Save your address for order delivery.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveAddress}>
            <textarea
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Enter your complete delivery address"
              rows={3}
              className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-700"
              required
            />

            <button
              type="submit"
              disabled={savingAddress}
              className="mt-3 bg-green-800 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              {savingAddress ? "Saving..." : "Save Address"}
            </button>

            {addressMessage && (
              <p className="text-sm mt-3 text-gray-600">
                {addressMessage}
              </p>
            )}
          </form>
        </section>

        {/* Account Information */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-orange-100 rounded-lg">
              <User size={20} className="text-orange-700" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                Account Information
              </h2>
              <p className="text-xs text-gray-500">
                Manage your personal account details.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs text-gray-500 mb-1">Account Name</p>
              <p className="text-sm font-medium text-gray-800">Guest User</p>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <p className="text-xs text-gray-500 mb-1">Account Status</p>
              <span className="text-xs font-medium text-green-700 bg-green-50 px-3 py-1 rounded-full">
                Active
              </span>
            </div>
          </div>
        </section>

      </div>
    </main>
  )
}

export default Settings
