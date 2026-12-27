import { useEffect, useState } from "react";
import { Utensils, ShieldAlert, Wallet, MapPin } from "lucide-react";
import { getCurrentUser, updateProfile } from "../services/auth";

function FoodPreferences() {
  const [diet, setDiet] = useState<"veg" | "nonveg" | "jain" | "eggetarian">("veg");
  const [allergens, setAllergens] = useState<string[]>([]);
  const [budget, setBudget] = useState(500);
  const [address, setAddress] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");


  const allergyOptions = [
    { label: "Peanuts", value: "peanut" },
    { label: "Milk", value: "dairy" },
    { label: "Gluten", value: "gluten" },
    { label: "Soy", value: "soy" },
    { label: "Shellfish", value: "shellfish" },
    { label: "Tree Nuts", value: "tree_nut" },
    { label: "Eggs", value: "egg" },
  ];

  const toggleAllergen = (allergen: string) => {
    setAllergens((current) =>
      current.includes(allergen)
        ? current.filter((item) => item !== allergen)
        : [...current, allergen]
    )
  }

  useEffect(() => {
    async function loadPreferences() {
      try {
        const user = await getCurrentUser();

        setDiet(user.diet as "veg" | "nonveg" | "jain" | "eggetarian");
        setAllergens(
          (user.allergens || []).map((allergen) => allergen.toLowerCase())
        );
        setBudget(user.budget || 500);
        setAddress(user.delivery_address || "");
      } catch (err) {
        setError("Unable to load your saved preferences.");
      }
    }

    loadPreferences();
  }, []);

  const handleSavePreferences = async () => {
    setSaving(true);
    setSaved(false);
    setError("");

    try {
      await updateProfile({
        diet,
        allergens,
        budget,
        ...(address.trim() ? { delivery_address: address.trim() } : {}),
      });

      setSaved(true);
    } catch (err) {
      setError("Unable to save preferences. Please try again.");
    } finally {
      setSaving(false);
    }
  };


  return (
    <main className="flex-1 min-w-0 overflow-y-auto bg-[#FCFCFA] p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Food Preferences
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Customize your food choices and delivery preferences.
          </p>
        </div>

        {/* Dietary Preference */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-green-100 rounded-lg">
              <Utensils size={20} className="text-green-700" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                Dietary Preference
              </h2>
              <p className="text-xs text-gray-500">
                What kind of food do you prefer?
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { value: "veg", label: "Vegetarian", emoji: "🥗" },
              { value: "nonveg", label: "Non-Vegetarian", emoji: "🍗" },
              { value: "jain", label: "Jain", emoji: "🙏" },
              { value: "eggetarian", label: "Eggetarian", emoji: "🥚" },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setDiet(option.value as "veg" | "nonveg" | "jain" | "eggetarian")}
                className={`flex items-center gap-3 p-4 rounded-xl border text-sm font-medium transition ${diet === option.value
                  ? "border-green-600 bg-green-50 text-green-800"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
              >
                <span className="text-xl">{option.emoji}</span>
                {option.label}
              </button>
            ))}
          </div>
        </section>

        {/* Allergy Preferences */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-red-100 rounded-lg">
              <ShieldAlert size={20} className="text-red-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                Food Allergies
              </h2>
              <p className="text-xs text-gray-500">
                Select ingredients you want to avoid.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {allergyOptions.map((allergen) => (
              <button
                key={allergen.value}
                onClick={() => toggleAllergen(allergen.value)}
                className={`px-3 py-3 rounded-xl border text-sm font-medium transition ${allergens.includes(allergen.value)
                  ? "border-red-400 bg-red-50 text-red-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
              >
                {allergens.includes(allergen.value) ? "✓ " : ""}
                {allergen.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-gray-400 mt-4">
            Your selected allergens will be excluded from food recommendations.
          </p>
        </section>


        {/* Budget Preference */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Wallet size={20} className="text-yellow-700" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                Default Food Budget
              </h2>
              <p className="text-xs text-gray-500">
                Set your preferred budget per order.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-500">Your budget</span>
            <span className="text-2xl font-bold text-green-700">
              ₹{budget}
            </span>
          </div>

          <input
            type="range"
            min="100"
            max="2000"
            step="50"
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full accent-green-600 cursor-pointer"
          />

          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>₹100</span>
            <span>₹2,000</span>
          </div>
        </section>

        {/* Delivery Address */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-blue-100 rounded-lg">
              <MapPin size={20} className="text-blue-700" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">
                Delivery Address
              </h2>
              <p className="text-xs text-gray-500">
                Where should we deliver your food?
              </p>
            </div>
          </div>

          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            rows={3}
            placeholder="Enter your delivery address..."
            className="w-full border border-gray-200 rounded-xl p-4 text-sm text-gray-700 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 resize-none"
          />

          <p className="text-xs text-gray-400 mt-2">
            Make sure your address is accurate for smooth delivery.
          </p>
        </section>


        <div className="flex justify-end mt-6 mb-8">
          <button
            onClick={handleSavePreferences}
            disabled={saving}
            className="px-6 py-3 bg-green-700 text-white rounded-xl text-sm font-semibold hover:bg-green-800 transition disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Preferences"}
          </button>
        </div>

        {saved && (
          <p className="text-sm text-green-700 text-right mb-6">
            ✓ Preferences saved successfully!
          </p>
        )}
        {error && (
          <p className="text-sm text-red-600 text-right mb-6">
            {error}
          </p>
        )}

      </div>
    </main>
  )
}

export default FoodPreferences
