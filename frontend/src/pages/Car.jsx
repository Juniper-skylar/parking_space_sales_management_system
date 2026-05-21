import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createCar, getCars } from "../api/api";

export default function Cars() {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        plateNumber: "",
        driverName: "",
        countryCode: "+250",
        phoneNumber: ""
    });

    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    // COUNTRIES
    const countries = [
        { code: "+93", flag: "🇦🇫", name: "Afghanistan" },
        { code: "+244", flag: "🇦🇴", name: "Angola" },
        { code: "+1264", flag: "🇦🇮", name: "Anguilla" },
        { code: "+358", flag: "🇦🇽", name: "Åland Islands" },
        { code: "+355", flag: "🇦🇱", name: "Albania" },
        { code: "+376", flag: "🇦🇩", name: "Andorra" },
        { code: "+971", flag: "🇦🇪", name: "United Arab Emirates" },
        { code: "+54", flag: "🇦🇷", name: "Argentina" },
        { code: "+374", flag: "🇦🇲", name: "Armenia" },
        { code: "+250", flag: "🇷🇼", name: "Rwanda" },
        { code: "+254", flag: "🇰🇪", name: "Kenya" },
        { code: "+255", flag: "🇹🇿", name: "Tanzania" },
        { code: "+256", flag: "🇺🇬", name: "Uganda" },
        { code: "+1", flag: "🇺🇸", name: "USA/Canada" },
        { code: "+44", flag: "🇬🇧", name: "United Kingdom" },
        { code: "+91", flag: "🇮🇳", name: "India" },
        { code: "+86", flag: "🇨🇳", name: "China" },
        { code: "+81", flag: "🇯🇵", name: "Japan" },
        { code: "+49", flag: "🇩🇪", name: "Germany" },
        { code: "+33", flag: "🇫🇷", name: "France" },
        { code: "+55", flag: "🇧🇷", name: "Brazil" },
        { code: "+27", flag: "🇿🇦", name: "South Africa" },
        { code: "+20", flag: "🇪🇬", name: "Egypt" },
        { code: "+234", flag: "🇳🇬", name: "Nigeria" },
        { code: "+966", flag: "🇸🇦", name: "Saudi Arabia" },
        { code: "+64", flag: "🇳🇿", name: "New Zealand" },
        { code: "+61", flag: "🇦🇺", name: "Australia" }
    ];

    // ================= FETCH CARS =================
    const fetchCars = async () => {

        try {

            const data = await getCars();

            if (Array.isArray(data)) {
                setCars(data);
            } else if (Array.isArray(data.cars)) {
                setCars(data.cars);
            } else {
                setCars([]);
            }

        } catch (err) {

            console.log(err);
            alert("Failed to load cars");

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCars();
    }, []);

    // ================= HANDLE INPUT =================
    const handleChange = (e) => {

        let value = e.target.value;

        // AUTO UPPERCASE FOR PLATE NUMBER
        if (e.target.name === "plateNumber") {
            value = value.toUpperCase();
        }

        // ONLY LETTERS FOR DRIVER NAME
        if (e.target.name === "driverName") {
            value = value.replace(/[^A-Za-z\s]/g, "");
        }

        // ONLY NUMBERS FOR PHONE
        if (e.target.name === "phoneNumber") {
            value = value.replace(/\D/g, "");
        }

        setForm({
            ...form,
            [e.target.name]: value
        });
    };

    // ================= SUBMIT =================
    const handleSubmit = async (e) => {

        e.preventDefault();

        // PLATE VALIDATION
        const plateRegex = /^RA[A-Z]\s\d{3}[A-Z]$/;

        if (!plateRegex.test(form.plateNumber)) {
            alert("Plate number must be like RAB 123C");
            return;
        }

        // DRIVER NAME VALIDATION
        const nameRegex = /^[A-Za-z\s]{3,}$/;

        if (!nameRegex.test(form.driverName)) {
            alert("Driver name must contain only letters");
            return;
        }

        // PHONE VALIDATION
        const phoneRegex = /^[0-9]{9,10}$/;

        if (!phoneRegex.test(form.phoneNumber)) {
            alert("Phone number must be 9–10 digits");
            return;
        }

        try {

            await createCar({
                plateNumber: form.plateNumber,
                driverName: form.driverName,
                countryCode: form.countryCode,
                phoneNumber: form.phoneNumber
            });

            alert("Car added successfully");

            setForm({
                plateNumber: "",
                driverName: "",
                countryCode: "+250",
                phoneNumber: ""
            });

            fetchCars();

            setShowForm(false);

        } catch (err) {

            alert(err.message || "Error adding car");
        }
    };

    return (

        <div className="p-6 max-w-7xl mx-auto">

            {/* HEADER */}
            <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

                <div className="flex items-center gap-3">

                    {/* BACK BUTTON */}
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition"
                    >
                        ←
                    </button>

                    <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
                        🚗 Registered Cars
                    </h2>

                </div>

                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white px-5 py-2.5 rounded-xl shadow-md transition-all font-semibold"
                >
                    {showForm ? "✖ Cancel" : "➕ Add New Car"}
                </button>

            </div>

            {/* FORM */}
            {showForm && (

                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 mb-10">

                    <form
                        onSubmit={handleSubmit}
                        className="flex flex-wrap gap-4 items-end"
                    >

                        {/* PLATE NUMBER */}
                        <div className="flex-1 min-w-[180px]">

                            <label className="block text-sm font-medium text-gray-600 mb-1">
                                Plate Number
                            </label>

                            <input
                                name="plateNumber"
                                placeholder="e.g., RAB 123C"
                                value={form.plateNumber}
                                onChange={handleChange}
                                pattern="^RA[A-Z]\s\d{3}[A-Z]$"
                                title="Plate number must be like RAB 123C"
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400"
                                required
                            />

                        </div>

                        {/* DRIVER NAME */}
                        <div className="flex-1 min-w-[180px]">

                            <label className="block text-sm font-medium text-gray-600 mb-1">
                                Driver Name
                            </label>

                            <input
                                name="driverName"
                                placeholder="Full name"
                                value={form.driverName}
                                onChange={handleChange}
                                pattern="^[A-Za-z\s]+$"
                                title="Only letters are allowed"
                                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400"
                                required
                            />

                        </div>

                        {/* PHONE */}
                        <div className="flex-1 min-w-[250px]">

                            <label className="block text-sm font-medium text-gray-600 mb-1">
                                Phone Number
                            </label>

                            <div className="flex border border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-blue-400">

                                {/* COUNTRY CODE */}
                                <select
                                    name="countryCode"
                                    value={form.countryCode}
                                    onChange={handleChange}
                                    className="border-0 bg-gray-50 px-3 py-2.5 text-sm font-medium focus:ring-0"
                                >

                                    {countries.map((c) => (
                                        <option key={c.code} value={c.code}>
                                            {c.flag} {c.code}
                                        </option>
                                    ))}

                                </select>

                                {/* PHONE NUMBER */}
                                <input
                                    name="phoneNumber"
                                    placeholder="788123456"
                                    value={form.phoneNumber}
                                    onChange={handleChange}
                                    maxLength={10}
                                    pattern="[0-9]{9,10}"
                                    title="Phone number must be 9–10 digits"
                                    className="border-0 flex-1 px-3 py-2.5 focus:ring-0"
                                    required
                                />

                            </div>

                            <p className="text-xs text-gray-400 mt-1">
                                9–10 digits, numbers only
                            </p>

                        </div>

                        {/* BUTTON */}
                        <button
                            type="submit"
                            className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white px-6 py-2.5 rounded-xl shadow-md transition-all font-semibold"
                        >
                            Save Car
                        </button>

                    </form>

                </div>
            )}

            {/* CAR LIST */}
            {loading ? (

                <div className="flex justify-center py-12">
                    <div className="animate-pulse text-gray-400">
                        Loading cars...
                    </div>
                </div>

            ) : cars.length === 0 ? (

                <div className="text-center py-12 bg-gray-50 rounded-2xl">
                    <p className="text-gray-500">
                        No cars found. Click "Add New Car" to register one.
                    </p>
                </div>

            ) : (

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                    {cars.map((car) => {

                        const country = countries.find(
                            c => c.code === car.countryCode
                        );

                        return (

                            <div
                                key={car._id}
                                className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-blue-100"
                            >

                                <div className="p-5">

                                    <div className="flex justify-between items-start">

                                        <h3 className="text-xl font-bold text-gray-800">
                                            🚘 {car.plateNumber}
                                        </h3>

                                        {country && (
                                            <span className="text-2xl">
                                                {country.flag}
                                            </span>
                                        )}

                                    </div>

                                    <div className="mt-3 space-y-1.5">

                                        <p className="text-gray-600">
                                            <span className="font-medium">
                                                Driver:
                                            </span>{" "}
                                            {car.driverName}
                                        </p>

                                        <p className="text-gray-600">
                                            <span className="font-medium">
                                                📞 Phone:
                                            </span>{" "}
                                            {car.countryCode} {car.phoneNumber}
                                        </p>

                                    </div>

                                </div>

                                <div className="h-1 bg-gradient-to-r from-blue-500 to-blue-300 w-0 group-hover:w-full transition-all duration-300"></div>

                            </div>
                        );
                    })}

                </div>
            )}

        </div>
    );
}