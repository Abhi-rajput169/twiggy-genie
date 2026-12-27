
import { useState } from "react"
import {
  generateToken,
  getCurrentUser,
  updateProfile,
  type UserProfile,
  type TokenRequest,
} from "../services/auth"
interface OnboardingProps {
    onAuthenticated: (user: UserProfile) => void
}

function Onboarding({ onAuthenticated }: OnboardingProps) {
    const [diet, setDiet] = useState<TokenRequest["diet"]>("veg")
    const [allergens, setAllergens] = useState<string[]>([])
    const [city, setCity] = useState("Bengaluru")
    const [budget, setBudget] = useState(500)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [deliveryAddress, setDeliveryAddress] = useState("")

    const cityOptions = [
        "Bengaluru",
        "Mumbai",
        "Delhi",
        "Hyderabad",
        "Chennai",
        "Pune",
    ]

    const allergenOptions = [
        "peanuts",
        "dairy",
        "gluten",
        "soy",
        "shellfish",
    ]

    const toggleAllergen = (allergen: string) => {
        setAllergens((current) =>
            current.includes(allergen)
                ? current.filter((item) => item !== allergen)
                : [...current, allergen]
        )
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        if (!deliveryAddress.trim()) {
            setError("Please enter your delivery address.")
            return
        }

        setLoading(true)
        setError("")

        try {
            await generateToken({ diet, allergens, city, budget })

            await updateProfile({
                delivery_address: deliveryAddress.trim(),
            })

            const profile = await getCurrentUser()
            onAuthenticated(profile)
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#FCFCFA] flex items-center justify-center p-5">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-100 p-7">
                <div className="text-center mb-7">
                    <div className="text-4xl mb-3">🍜</div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        Welcome to Twiggy Genie
                    </h1>
                    <p className="text-gray-500 mt-2">
                        Let's personalize your food experience.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Your food preference
                        </label>
                        <select
                            value={diet}
                            onChange={(e) => setDiet(e.target.value as TokenRequest["diet"])}
                            className="w-full border rounded-lg p-3 bg-white"
                        >
                            <option value="veg">Vegetarian</option>
                            <option value="jain">Jain</option>
                            <option value="eggetarian">Eggetarian</option>
                            <option value="nonveg">Non-Vegetarian</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Allergies (select all that apply)
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            {allergenOptions.map((allergen) => (
                                <label key={allergen} className="flex items-center gap-2 text-sm">
                                    <input
                                        type="checkbox"
                                        checked={allergens.includes(allergen)}
                                        onChange={() => toggleAllergen(allergen)}
                                    />
                                    <span className="capitalize">{allergen}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Your city
                        </label>
                        <select
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            required
                            className="w-full border rounded-lg p-3 bg-white"
                        >
                            {cityOptions.map((option) => (
                                <option key={option} value={option}>
                                    {option}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Delivery Address
                        </label>

                        <textarea
                            value={deliveryAddress}
                            onChange={(e) => setDeliveryAddress(e.target.value)}
                            placeholder="Enter your complete delivery address"
                            className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-700"
                            rows={3}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Your food budget: ₹{budget}
                        </label>
                        <input
                            type="range"
                            min="100"
                            max="3000"
                            step="50"
                            value={budget}
                            onChange={(e) => setBudget(Number(e.target.value))}
                            className="w-full accent-orange-500"
                        />
                    </div>

                    {error && (
                        <p className="text-sm text-red-600">{error}</p>
                    )}

                    <button
                        type="submit"
                        disabled={loading || city.trim().length < 2}
                        className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg p-3 disabled:opacity-50"
                    >
                        {loading ? "Setting things up..." : "Continue"}
                    </button>
                </form>
            </div>
        </div>
    )
}

export default Onboarding
