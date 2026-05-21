import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { getCars, getSlots, getRecords, getPayments } from "../api/api";

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalSlots: 0,
        occupiedSlots: 0,
        activeRecords: 0,
        todayRevenue: 0
    });
    const [loading, setLoading] = useState(true);
    const [contentCounts, setContentCounts] = useState({
        cars: 0,
        slots: 0,
        records: 0,
        payments: 0
    });
    const [contentLoading, setContentLoading] = useState(true);

    // Fetch dashboard stats (total slots, occupied, revenue etc.)
    const fetchDashboardStats = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get("http://localhost:2000/api/dashboard/stats", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStats(res.data);
        } catch (error) {
            console.log("Dashboard error:", error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch counts for Cars, Slots, Records, Payments (content distribution)
    const fetchContentCounts = async () => {
        try {
            const [carsRes, slotsRes, recordsRes, paymentsRes] = await Promise.all([
                getCars(),
                getSlots(),
                getRecords(),
                getPayments()
            ]);
            setContentCounts({
                cars: Array.isArray(carsRes) ? carsRes.length : (carsRes.cars?.length || 0),
                slots: Array.isArray(slotsRes) ? slotsRes.length : (slotsRes.slots?.length || 0),
                records: Array.isArray(recordsRes) ? recordsRes.length : (recordsRes.records?.length || 0),
                payments: Array.isArray(paymentsRes) ? paymentsRes.length : (paymentsRes.payments?.length || 0)
            });
        } catch (err) {
            console.log("Error fetching content counts:", err);
        } finally {
            setContentLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardStats();
        fetchContentCounts();
    }, []);

    // Data for slot occupancy pie chart
    const freeSlots = stats.totalSlots - stats.occupiedSlots;
    const pieOccupancyData = [
        { name: "Occupied Slots", value: stats.occupiedSlots, color: "#f97316" },
        { name: "Free Slots", value: freeSlots, color: "#22c55e" }
    ];

    // Data for content distribution pie chart
    const contentPieData = [
        { name: "Cars", value: contentCounts.cars, color: "#3b82f6" },
        { name: "Slots", value: contentCounts.slots, color: "#8b5cf6" },
        { name: "Parking Records", value: contentCounts.records, color: "#06b6d4" },
        { name: "Payments", value: contentCounts.payments, color: "#10b981" }
    ].filter(item => item.value > 0); // exclude zero values

    const quickActions = [
        { name: "Register Car", icon: "🚗", path: "/cars", color: "bg-blue-500 hover:bg-blue-600" },
        { name: "Add Parking Slot", icon: "🅿️", path: "/slots", color: "bg-purple-500 hover:bg-purple-600" },
        { name: "New Parking Record", icon: "📝", path: "/records", color: "bg-indigo-500 hover:bg-indigo-600" },
        { name: "View Payments", icon: "💰", path: "/payments", color: "bg-green-500 hover:bg-green-600" },
        { name: "Generate Report", icon: "📊", path: "/reports", color: "bg-orange-500 hover:bg-orange-600" }
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[70vh]">
                <p className="text-lg font-semibold text-gray-500">Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Page Title */}
            <div>
                <h2 className="text-3xl font-bold text-gray-800">Dashboard</h2>
                <p className="text-gray-500 mt-1">Parking management system overview</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-blue-500 hover:shadow-xl transition">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Total Slots</h3>
                            <p className="text-4xl font-bold text-gray-800 mt-2">{stats.totalSlots}</p>
                        </div>
                        <div className="text-5xl">🚗</div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-orange-500 hover:shadow-xl transition">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Occupied Slots</h3>
                            <p className="text-4xl font-bold text-orange-600 mt-2">{stats.occupiedSlots}</p>
                        </div>
                        <div className="text-5xl">🅿️</div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-indigo-500 hover:shadow-xl transition">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Active Records</h3>
                            <p className="text-4xl font-bold text-indigo-600 mt-2">{stats.activeRecords}</p>
                        </div>
                        <div className="text-5xl">📋</div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl shadow-md p-6 border-l-4 border-green-500 hover:shadow-xl transition">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Today's Revenue</h3>
                            <p className="text-4xl font-bold text-green-600 mt-2">{stats.todayRevenue.toLocaleString()} RWF</p>
                        </div>
                        <div className="text-5xl">💰</div>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-md p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">⚡ Quick Actions</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {quickActions.map((action) => (
                        <button
                            key={action.name}
                            onClick={() => navigate(action.path)}
                            className={`${action.color} text-white rounded-xl px-4 py-3 flex items-center justify-center gap-2 transition-all duration-200 hover:shadow-lg transform hover:scale-105`}
                        >
                            <span className="text-xl">{action.icon}</span>
                            <span className="font-medium">{action.name}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Two Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pie Chart 1: Slot Occupancy */}
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">🥧 Slot Occupancy</h3>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieOccupancyData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                >
                                    {pieOccupancyData.map((entry, idx) => (
                                        <Cell key={`cell-${idx}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => `${value} slots`} />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="text-center text-gray-500 text-sm mt-4">
                        {stats.occupiedSlots} of {stats.totalSlots} slots are currently occupied.
                    </div>
                </div>

                {/* Pie Chart 2: Content Distribution (Cars, Slots, Records, Payments) */}
                <div className="bg-white rounded-2xl shadow-md p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">📊 Content Overview</h3>
                    {contentLoading ? (
                        <div className="flex justify-center items-center h-80">
                            <p className="text-gray-400">Loading content stats...</p>
                        </div>
                    ) : contentPieData.length === 0 ? (
                        <div className="flex justify-center items-center h-80">
                            <p className="text-gray-400">No data available</p>
                        </div>
                    ) : (
                        <>
                            <div className="h-80 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={contentPieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={100}
                                            paddingAngle={5}
                                            dataKey="value"
                                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                        >
                                            {contentPieData.map((entry, idx) => (
                                                <Cell key={`cell-${idx}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(value) => `${value} records`} />
                                        <Legend verticalAlign="bottom" height={36} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="text-center text-gray-500 text-sm mt-4">
                                Total records across all modules: {contentPieData.reduce((sum, item) => sum + item.value, 0)}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;