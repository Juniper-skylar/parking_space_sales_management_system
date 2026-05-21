import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api/api";
import axios from "axios";

export default function Login() {
    const navigate = useNavigate();

    // ================= LOGIN STATE =================
    const [form, setForm] = useState({
        username: "",
        password: ""
    });

    // ================= FORGOT PASSWORD STATE =================
    const [showForgot, setShowForgot] = useState(false);
    const [step, setStep] = useState(1);
    const [resetData, setResetData] = useState({
        username: "",
        phoneNumber: "",
        newPassword: ""
    });
    const [userId, setUserId] = useState(null);

    // ================= LOGIN =================
    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await login(form);
            if (res.token) localStorage.setItem("token", res.token);
            if (res.user) localStorage.setItem("user", JSON.stringify(res.user));
            alert("Login successful");
            navigate("/dashboard");
        } catch (error) {
            alert(error.message || "Login failed");
        }
    };

    // ================= VERIFY USER =================
    const verifyUser = async () => {
        try {
            const res = await axios.post("http://localhost:2000/api/auth/verify-user", {
                username: resetData.username,
                phoneNumber: resetData.phoneNumber
            });
            setUserId(res.data.userId);
            setStep(2);
            alert("User verified");
        } catch (err) {
            alert("Invalid username or phone number");
        }
    };

    // ================= RESET PASSWORD =================
    const resetPassword = async () => {
        try {
            await axios.post("http://localhost:2000/api/auth/reset-password", {
                userId,
                newPassword: resetData.newPassword
            });
            alert("Password reset successful");
            setShowForgot(false);
            setStep(1);
            setResetData({ username: "", phoneNumber: "", newPassword: "" });
        } catch (err) {
            alert("Reset failed");
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-100 via-indigo-50 to-purple-100 flex items-center justify-center p-6">
            {/* ================= LOGIN CARD ================= */}
            {!showForgot && (
                <div className="w-full max-w-md">
                    <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-8 border border-white/50 transition-all duration-300 hover:shadow-3xl">
                        {/* Simple Heading */}
                        <div className="text-center mb-2">
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-700 to-purple-700 bg-clip-text text-transparent">
                                SmartPark
                            </h1>
                            <p className="text-gray-400 text-xs mt-1">Parking Management System</p>
                        </div>

                        <div className="text-center mb-6">
                            <div className="text-5xl mb-2 inline-block animate-bounce">🔐✨</div>
                            <h2 className="text-2xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                                Welcome Back
                            </h2>
                            <p className="text-gray-500 text-sm mt-1">Sign in to access your dashboard</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                                <input
                                    type="text"
                                    name="username"
                                    placeholder="Enter your username"
                                    value={form.username}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200 transition"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                <input
                                    type="password"
                                    name="password"
                                    placeholder="••••••••"
                                    value={form.password}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200 transition"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transition duration-200 transform hover:scale-[1.02]"
                            >
                                🚀 Login
                            </button>
                        </form>

                        <div className="mt-6 text-center">
                            <button
                                onClick={() => setShowForgot(true)}
                                className="text-sm text-blue-600 hover:text-blue-800 hover:underline transition"
                            >
                                Forgot password?
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ================= FORGOT PASSWORD CARD ================= */}
            {showForgot && (
                <div className="w-full max-w-md">
                    <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-8 border border-white/50">
                        {/* Same heading for consistency */}
                        <div className="text-center mb-4">
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-700 to-purple-700 bg-clip-text text-transparent">
                                SmartPark
                            </h1>
                        </div>

                        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
                            {step === 1 ? "🔐 Reset Password" : "✏️ Create New Password"}
                        </h2>

                        {step === 1 && (
                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                                    <input
                                        type="text"
                                        placeholder="Your username"
                                        value={resetData.username}
                                        onChange={(e) => setResetData({ ...resetData, username: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200 transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                    <input
                                        type="tel"
                                        placeholder="Registered phone number"
                                        value={resetData.phoneNumber}
                                        onChange={(e) => setResetData({ ...resetData, phoneNumber: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200 transition"
                                    />
                                </div>
                                <button
                                    onClick={verifyUser}
                                    className="w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white font-bold py-3 rounded-xl shadow-md transition"
                                >
                                    Verify Identity
                                </button>
                            </div>
                        )}

                        {step === 2 && (
                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                                    <input
                                        type="password"
                                        placeholder="Enter new password"
                                        value={resetData.newPassword}
                                        onChange={(e) => setResetData({ ...resetData, newPassword: e.target.value })}
                                        className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200 transition"
                                    />
                                </div>
                                <button
                                    onClick={resetPassword}
                                    className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-3 rounded-xl shadow-md transition"
                                >
                                    Reset Password
                                </button>
                            </div>
                        )}

                        <div className="mt-6 text-center">
                            <button
                                onClick={() => {
                                    setShowForgot(false);
                                    setStep(1);
                                    setResetData({ username: "", phoneNumber: "", newPassword: "" });
                                }}
                                className="text-sm text-gray-500 hover:text-gray-700 transition"
                            >
                                ← Back to Login
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}