import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createSlot, getSlots } from "../api/api";

export default function Slots() {
    const navigate = useNavigate();

    const [slotNumber, setSlotNumber] = useState("");
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState("");

    // ================= FETCH ALL SLOTS =================
    const fetchSlots = async () => {
        try {
            const data = await getSlots();
            if (Array.isArray(data)) {
                setSlots(data);
            } else if (Array.isArray(data.slots)) {
                setSlots(data.slots);
            } else {
                setSlots([]);
            }
        } catch (err) {
            console.log(err);
            alert("Failed to load slots");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSlots();
    }, []);

    // ================= VALIDATED CREATE SLOT =================
    const handleSubmit = async (e) => {
        e.preventDefault();
        const cleanedSlot = slotNumber.trim().toUpperCase();

        if (!cleanedSlot) {
            setError("Slot number is required");
            return;
        }

        const slotRegex = /^[A-Z]{1,2}[0-9]{1,3}$/;
        if (!slotRegex.test(cleanedSlot)) {
            setError("Invalid format. Use like A1, B2, C10");
            return;
        }

        const exists = slots.find((s) => s.slotNumber?.toUpperCase() === cleanedSlot);
        if (exists) {
            setError("This slot already exists");
            return;
        }

        setError("");

        try {
            await createSlot({ slotNumber: cleanedSlot });
            setSlotNumber("");
            fetchSlots();
            alert("Slot created successfully");
            setShowForm(false);
        } catch (err) {
            console.log(err);
            alert(err.message || "Failed to create slot");
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header with Back Button and Title */}
            <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition flex items-center justify-center"
                        aria-label="Back to Dashboard"
                    >
                        <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                    <div>
                        <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
                            📋 Parking Slots
                        </h2>
                        <p className="text-gray-500 text-sm">Manage your parking spaces</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <span className="bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-semibold">
                        Total: {slots.length}
                    </span>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white px-5 py-2 rounded-xl shadow-md hover:shadow-lg transition font-semibold flex items-center gap-2"
                    >
                        {showForm ? "✖ Cancel" : "➕ Add Slot"}
                    </button>
                </div>
            </div>

            {/* Modern Form Card */}
            {showForm && (
                <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-100 p-6 mb-10 transition-all">
                    <form onSubmit={handleSubmit} className="flex flex-wrap gap-4 items-end">
                        <div className="flex-1 min-w-[240px]">
                            <label className="block text-sm font-medium text-gray-600 mb-1">
                                Slot Number
                            </label>
                            <input
                                type="text"
                                placeholder="e.g., A1, B2, C10"
                                value={slotNumber}
                                onChange={(e) => {
                                    setSlotNumber(e.target.value);
                                    setError("");
                                }}
                                className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 transition ${
                                    error ? "border-red-500 focus:ring-red-400" : "border-gray-200"
                                }`}
                            />
                            {error && (
                                <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                                    <span>⚠️</span> {error}
                                </p>
                            )}
                        </div>
                        <button
                            type="submit"
                            className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white px-6 py-2.5 rounded-xl shadow-md hover:shadow-lg transition font-semibold"
                        >
                            Save Slot
                        </button>
                    </form>
                </div>
            )}

            {/* Slot List */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-gray-100 rounded-2xl p-5 animate-pulse">
                            <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        </div>
                    ))}
                </div>
            ) : slots.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl">
                    <p className="text-gray-500">No parking slots found. Click "Add Slot" to create one.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {slots.map((slot) => (
                        <div
                            key={slot._id}
                            className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-blue-100"
                        >
                            <div className="p-5">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-800">
                                            🅿️ {slot.slotNumber}
                                        </h3>
                                        <p className="mt-2 text-gray-600">
                                            Status:{" "}
                                            <span
                                                className={`font-semibold ${
                                                    slot.status === "occupied"
                                                        ? "text-red-600"
                                                        : "text-green-600"
                                                }`}
                                            >
                                                {slot.status || "available"}
                                            </span>
                                        </p>
                                    </div>
                                    <div className="text-4xl opacity-50 group-hover:opacity-100 transition">
                                        🚗
                                    </div>
                                </div>
                            </div>
                            <div className="h-1 bg-gradient-to-r from-blue-500 to-blue-300 w-0 group-hover:w-full transition-all duration-300"></div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}