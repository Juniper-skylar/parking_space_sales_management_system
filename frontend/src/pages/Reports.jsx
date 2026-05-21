import { useState } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import { getDailyReport } from "../api/api";

export default function Reports() {
    const navigate = useNavigate();
    const [payments, setPayments] = useState([]);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [totalPayments, setTotalPayments] = useState(0);
    const [selectedDate, setSelectedDate] = useState("");
    const [loading, setLoading] = useState(false);
    const [reportGenerated, setReportGenerated] = useState(false);

    const loadReport = async (date = "") => {
        try {
            setLoading(true);
            const res = await getDailyReport(date);
            setPayments(res.payments || []);
            setTotalRevenue(res.totalRevenue || 0);
            setTotalPayments(res.totalPayments || 0);
        } catch (err) {
            console.log(err);
            alert("Failed to load reports");
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateReport = async () => {
        await loadReport(selectedDate);
        setReportGenerated(true);
    };

    const handleRefresh = () => {
        setSelectedDate("");
        setPayments([]);
        setTotalRevenue(0);
        setTotalPayments(0);
        setReportGenerated(false);
    };

    const downloadPDF = () => {
        const pdf = new jsPDF();
        pdf.setFontSize(20);
        pdf.text("SmartPark - Daily Sales Report", 20, 20);
        pdf.setFontSize(12);
        pdf.text(`Date: ${selectedDate || new Date().toLocaleDateString()}`, 20, 40);
        pdf.text(`Total Payments: ${totalPayments}`, 20, 50);
        pdf.text(`Total Revenue: ${totalRevenue.toLocaleString()} RWF`, 20, 60);

        let y = 80;
        pdf.text("Payment Details:", 20, y);
        y += 10;

        payments.forEach((p, i) => {
            const carPlate = p.recordId?.carId?.plateNumber || "N/A";
            const slotNum = p.recordId?.slotId?.slotNumber || "N/A";
            pdf.text(`${i+1}. ${carPlate} | Slot ${slotNum} | ${p.amount} RWF`, 20, y);
            y += 8;
            if (y > 270) {
                pdf.addPage();
                y = 20;
            }
        });
        pdf.save(`report_${selectedDate || "today"}.pdf`);
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header with Back Button */}
            <div className="flex items-center gap-3 mb-8">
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
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
                        📊 Reports & Analytics
                    </h1>
                    <p className="text-gray-500 mt-1">Generate and export daily parking revenue reports</p>
                </div>
            </div>

            {/* Control Panel */}
            <div className="bg-white rounded-2xl shadow-md p-6 mb-8">
                <div className="flex flex-wrap gap-4 items-end">
                    <div className="flex-1 min-w-[180px]">
                        <label className="block text-sm font-medium text-gray-600 mb-1">Select Date</label>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                        />
                    </div>
                    <button
                        onClick={handleGenerateReport}
                        className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white px-5 py-2 rounded-xl shadow-md hover:shadow-lg transition font-semibold flex items-center gap-2"
                    >
                        📊 Generate Report
                    </button>
                    <button
                        onClick={handleRefresh}
                        className="bg-gray-500 hover:bg-gray-600 text-white px-5 py-2 rounded-xl shadow-md transition font-semibold flex items-center gap-2"
                    >
                        🔄 Reset
                    </button>
                    <button
                        onClick={downloadPDF}
                        disabled={!reportGenerated || loading}
                        className={`bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl shadow-md transition font-semibold flex items-center gap-2 ${
                            (!reportGenerated || loading) && "opacity-50 cursor-not-allowed"
                        }`}
                    >
                        📥 Export PDF
                    </button>
                </div>
            </div>

            {/* Before Generate */}
            {!reportGenerated && !loading && (
                <div className="text-center py-16 bg-gray-50 rounded-2xl">
                    <p className="text-gray-500">📅 Select a date and click "Generate Report" to view data</p>
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="flex justify-center py-12">
                    <div className="animate-pulse text-gray-400">Loading report data...</div>
                </div>
            )}

            {/* Results */}
            {reportGenerated && !loading && (
                <>
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                        <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-green-500">
                            <p className="text-gray-500 text-sm">Total Revenue</p>
                            <p className="text-3xl font-bold text-green-600">{totalRevenue.toLocaleString()} RWF</p>
                        </div>
                        <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-blue-500">
                            <p className="text-gray-500 text-sm">Number of Payments</p>
                            <p className="text-3xl font-bold text-blue-600">{totalPayments}</p>
                        </div>
                        <div className="bg-white rounded-2xl shadow-md p-5 border-l-4 border-purple-500">
                            <p className="text-gray-500 text-sm">Parking Records</p>
                            <p className="text-3xl font-bold text-purple-600">{payments.length}</p>
                        </div>
                    </div>

                    {/* Payments Table */}
                    <div className="bg-white rounded-2xl shadow-md overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gradient-to-r from-gray-100 to-gray-50 border-b">
                                    <tr>
                                        <th className="px-5 py-3 text-left text-sm font-semibold text-gray-600">#</th>
                                        <th className="px-5 py-3 text-left text-sm font-semibold text-gray-600">Plate Number</th>
                                        <th className="px-5 py-3 text-left text-sm font-semibold text-gray-600">Slot</th>
                                        <th className="px-5 py-3 text-left text-sm font-semibold text-gray-600">Amount (RWF)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {payments.map((p, i) => (
                                        <tr key={p._id} className="hover:bg-gray-50 transition">
                                            <td className="px-5 py-3 text-gray-700">{i + 1}</td>
                                            <td className="px-5 py-3 font-medium text-gray-800">
                                                🚘 {p.recordId?.carId?.plateNumber || "N/A"}
                                            </td>
                                            <td className="px-5 py-3 text-gray-600">
                                                🅿️ {p.recordId?.slotId?.slotNumber || "N/A"}
                                            </td>
                                            <td className="px-5 py-3 font-semibold text-green-600">
                                                {p.amount.toLocaleString()} RWF
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                             </table>
                        </div>
                        {payments.length === 0 && (
                            <div className="text-center py-8 text-gray-400">
                                No payments found for the selected date.
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}