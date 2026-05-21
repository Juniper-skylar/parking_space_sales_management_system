import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
    createRecord,
    getRecords,
    markExit,
    getCars,
    getSlots,
    updateRecord,
    deleteRecord
} from "../api/api";

export default function ParkingRecord() {
    const navigate = useNavigate();
    const [records, setRecords] = useState([]);
    const [cars, setCars] = useState([]);
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    // Form state
    const [form, setForm] = useState({ carId: "", slotId: "" });

    // Searchable dropdown states
    const [carSearch, setCarSearch] = useState("");
    const [showCarDropdown, setShowCarDropdown] = useState(false);
    const [slotSearch, setSlotSearch] = useState("");
    const [showSlotDropdown, setShowSlotDropdown] = useState(false);
    const carDropdownRef = useRef(null);
    const slotDropdownRef = useRef(null);

    // Edit state
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ carId: "", slotId: "" });

    // Filter cars and slots based on search
    const filteredCars = cars.filter(car =>
        car.plateNumber.toLowerCase().includes(carSearch.toLowerCase())
    );
    const filteredSlots = slots.filter(slot =>
        slot.slotNumber.toLowerCase().includes(slotSearch.toLowerCase())
    );

    // Get selected car/slot display
    const selectedCar = cars.find(c => c._id === form.carId);
    const selectedSlot = slots.find(s => s._id === form.slotId);

    // ================= LOAD DATA =================
    const loadData = async () => {
        try {
            const recRes = await getRecords();
            const carRes = await getCars();
            const slotRes = await getSlots();
            setRecords(recRes.records || recRes || []);
            setCars(carRes.cars || carRes || []);
            setSlots(slotRes.slots || slotRes || []);
        } catch (err) {
            console.log(err);
            alert("Failed to load data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (carDropdownRef.current && !carDropdownRef.current.contains(event.target))
                setShowCarDropdown(false);
            if (slotDropdownRef.current && !slotDropdownRef.current.contains(event.target))
                setShowSlotDropdown(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // ================= CREATE =================
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.carId || !form.slotId) {
            alert("Please select both car and slot");
            return;
        }
        try {
            await createRecord(form);
            setForm({ carId: "", slotId: "" });
            setCarSearch("");
            setSlotSearch("");
            loadData();
            setShowForm(false);
            alert("Parking record created");
        } catch (err) {
            alert(err.message);
        }
    };

    // ================= EXIT =================
    const handleExit = async (id) => {
        try {
            await markExit(id);
            loadData();
        } catch (err) {
            alert(err.message);
        }
    };

    // ================= DELETE =================
    const handleDelete = async (id) => {
        if (!window.confirm("Delete this record?")) return;
        try {
            await deleteRecord(id);
            loadData();
        } catch (err) {
            alert(err.message);
        }
    };

    // ================= EDIT =================
    const startEdit = (record) => {
        setEditingId(record._id);
        setEditForm({
            carId: record.carId?._id,
            slotId: record.slotId?._id
        });
    };

    const handleUpdate = async (id) => {
        if (!editForm.carId || !editForm.slotId) {
            alert("Please select both car and slot");
            return;
        }
        try {
            await updateRecord(id, editForm);
            setEditingId(null);
            loadData();
            alert("Record updated");
        } catch (err) {
            alert(err.message);
        }
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    // Helper to format date
    const formatDate = (dateString) => {
        if (!dateString) return "—";
        return new Date(dateString).toLocaleString();
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header with Back button */}
            <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
                <div className="flex items-center gap-3">
                    {/* ← Back to Dashboard Button */}
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition flex items-center justify-center"
                        aria-label="Back to Dashboard"
                    >
                        <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                    </button>
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
                        📋 Parking Records
                    </h2>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg transition font-semibold flex items-center gap-2"
                >
                    {showForm ? "✖ Cancel" : "➕ New Record"}
                </button>
            </div>

            {/* Create Form Card (unchanged) */}
            {showForm && (
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 mb-10">
                    <form onSubmit={handleSubmit} className="flex flex-wrap gap-4 items-end">
                        {/* Searchable Car Dropdown */}
                        <div className="flex-1 min-w-[200px]" ref={carDropdownRef}>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Car</label>
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setShowCarDropdown(!showCarDropdown)}
                                    className="w-full text-left px-4 py-2.5 border border-gray-200 rounded-xl bg-white flex justify-between items-center hover:border-blue-300 transition"
                                >
                                    <span>
                                        {selectedCar ? `🚘 ${selectedCar.plateNumber}` : "Select Car"}
                                    </span>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                {showCarDropdown && (
                                    <div className="absolute left-0 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg z-10 max-h-60 overflow-y-auto">
                                        <div className="sticky top-0 bg-white p-2 border-b">
                                            <input
                                                type="text"
                                                placeholder="Search car..."
                                                value={carSearch}
                                                onChange={(e) => setCarSearch(e.target.value)}
                                                className="w-full px-3 py-1.5 border rounded-lg text-sm"
                                                autoFocus
                                            />
                                        </div>
                                        {filteredCars.map(car => (
                                            <button
                                                key={car._id}
                                                type="button"
                                                onClick={() => {
                                                    setForm({ ...form, carId: car._id });
                                                    setCarSearch("");
                                                    setShowCarDropdown(false);
                                                }}
                                                className="w-full text-left px-4 py-2 hover:bg-blue-50 flex items-center gap-2"
                                            >
                                                🚘 {car.plateNumber} - {car.driverName}
                                            </button>
                                        ))}
                                        {filteredCars.length === 0 && (
                                            <div className="px-4 py-2 text-gray-400">No cars found</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Searchable Slot Dropdown */}
                        <div className="flex-1 min-w-[200px]" ref={slotDropdownRef}>
                            <label className="block text-sm font-medium text-gray-600 mb-1">Parking Slot</label>
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setShowSlotDropdown(!showSlotDropdown)}
                                    className="w-full text-left px-4 py-2.5 border border-gray-200 rounded-xl bg-white flex justify-between items-center hover:border-blue-300 transition"
                                >
                                    <span>
                                        {selectedSlot ? `🅿️ ${selectedSlot.slotNumber}` : "Select Slot"}
                                    </span>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                {showSlotDropdown && (
                                    <div className="absolute left-0 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-lg z-10 max-h-60 overflow-y-auto">
                                        <div className="sticky top-0 bg-white p-2 border-b">
                                            <input
                                                type="text"
                                                placeholder="Search slot..."
                                                value={slotSearch}
                                                onChange={(e) => setSlotSearch(e.target.value)}
                                                className="w-full px-3 py-1.5 border rounded-lg text-sm"
                                                autoFocus
                                            />
                                        </div>
                                        {filteredSlots.map(slot => (
                                            <button
                                                key={slot._id}
                                                type="button"
                                                onClick={() => {
                                                    setForm({ ...form, slotId: slot._id });
                                                    setSlotSearch("");
                                                    setShowSlotDropdown(false);
                                                }}
                                                className="w-full text-left px-4 py-2 hover:bg-blue-50 flex items-center gap-2"
                                            >
                                                🅿️ {slot.slotNumber} - {slot.status || "available"}
                                            </button>
                                        ))}
                                        {filteredSlots.length === 0 && (
                                            <div className="px-4 py-2 text-gray-400">No slots found</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white px-6 py-2.5 rounded-xl shadow-md hover:shadow-lg transition font-semibold"
                        >
                            Create Record
                        </button>
                    </form>
                </div>
            )}

            {/* Records Grid */}
            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-pulse text-gray-400">Loading records...</div>
                </div>
            ) : records.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl">
                    <p className="text-gray-500">No parking records found. Click "New Record" to create one.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {records.map((record) => (
                        <div
                            key={record._id}
                            className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-blue-100"
                        >
                            <div className="p-5">
                                {editingId !== record._id ? (
                                    // View Mode
                                    <>
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-sm text-gray-500">Car</p>
                                                <p className="font-semibold text-lg">🚘 {record.carId?.plateNumber}</p>
                                            </div>
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                                record.status === "active" 
                                                    ? "bg-green-100 text-green-700" 
                                                    : "bg-gray-100 text-gray-700"
                                            }`}>
                                                {record.status}
                                            </span>
                                        </div>
                                        <div className="mt-3">
                                            <p className="text-sm text-gray-500">Slot</p>
                                            <p className="font-medium">🅿️ {record.slotId?.slotNumber}</p>
                                        </div>
                                        <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                                            <div>
                                                <p className="text-gray-500">Entry</p>
                                                <p className="font-medium">{formatDate(record.entryTime)}</p>
                                            </div>
                                            <div>
                                                <p className="text-gray-500">Exit</p>
                                                <p className="font-medium">{formatDate(record.exitTime) || "—"}</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t">
                                            {record.status === "active" && (
                                                <button
                                                    onClick={() => handleExit(record._id)}
                                                    className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-lg text-sm transition"
                                                >
                                                    Exit
                                                </button>
                                            )}
                                            <button
                                                onClick={() => startEdit(record)}
                                                className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1.5 rounded-lg text-sm transition"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(record._id)}
                                                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm transition"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    // Edit Mode
                                    <div className="space-y-3">
                                        <div>
                                            <label className="block text-sm text-gray-600 mb-1">Car</label>
                                            <select
                                                value={editForm.carId}
                                                onChange={(e) =>
                                                    setEditForm({ ...editForm, carId: e.target.value })
                                                }
                                                className="w-full border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-400"
                                            >
                                                <option value="">Select Car</option>
                                                {cars.map(c => (
                                                    <option key={c._id} value={c._id}>
                                                        {c.plateNumber} - {c.driverName}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm text-gray-600 mb-1">Slot</label>
                                            <select
                                                value={editForm.slotId}
                                                onChange={(e) =>
                                                    setEditForm({ ...editForm, slotId: e.target.value })
                                                }
                                                className="w-full border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-400"
                                            >
                                                <option value="">Select Slot</option>
                                                {slots.map(s => (
                                                    <option key={s._id} value={s._id}>
                                                        {s.slotNumber}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="flex gap-2 pt-2">
                                            <button
                                                onClick={() => handleUpdate(record._id)}
                                                className="flex-1 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-sm transition"
                                            >
                                                Save
                                            </button>
                                            <button
                                                onClick={() => setEditingId(null)}
                                                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white px-3 py-1.5 rounded-lg text-sm transition"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="h-1 bg-gradient-to-r from-blue-500 to-blue-300 w-0 group-hover:w-full transition-all duration-300"></div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}