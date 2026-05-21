import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import {
    getPendingPayments,
    createPayment,
    getPayments,
    deletePayment
} from "../api/api";

export default function Payments() {
    const navigate = useNavigate();

    const [pendingRecords, setPendingRecords] = useState([]);
    const [payments, setPayments] = useState([]);
    const [selectedRecord, setSelectedRecord] = useState(null);

    // ================= LOAD DATA =================
    const loadData = async () => {
        try {
            const pendingRes = await getPendingPayments();
            const paymentRes = await getPayments();
            setPendingRecords(pendingRes.records || []);
            setPayments(paymentRes.payments || []);
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // ================= SELECT RECORD =================
    const handleSelectRecord = (e) => {
        const recordId = e.target.value;
        const found = pendingRecords.find((r) => r._id === recordId);
        setSelectedRecord(found);
    };

    // ================= CREATE PAYMENT =================
    const handlePayment = async () => {
        try {
            if (!selectedRecord) {
                return alert("Select parking record");
            }
            await createPayment({ recordId: selectedRecord._id });
            alert("Payment completed successfully");
            setSelectedRecord(null);
            loadData();
        } catch (err) {
            alert(err.message || "Payment failed");
        }
    };

    // ================= DOWNLOAD CURRENT RECEIPT =================
    const downloadReceipt = () => {
        if (!selectedRecord) {
            return alert("No receipt selected");
        }
        const pdf = new jsPDF();
        pdf.setFontSize(20);
        pdf.text("Parking Payment Receipt", 20, 20);
        pdf.setFontSize(12);
        pdf.text(`Plate Number: ${selectedRecord.carId?.plateNumber}`, 20, 40);
        pdf.text(`Parking Slot: ${selectedRecord.slotId?.slotNumber}`, 20, 50);
        pdf.text(`Entry Time: ${new Date(selectedRecord.entryTime).toLocaleString()}`, 20, 60);
        pdf.text(`Exit Time: ${new Date(selectedRecord.exitTime).toLocaleString()}`, 20, 70);
        pdf.text(`Duration: ${selectedRecord.duration} hour(s)`, 20, 80);
        pdf.text(`Amount Paid: ${selectedRecord.duration * 500} RWF`, 20, 90);
        pdf.text(`Payment Date: ${new Date().toLocaleString()}`, 20, 100);
        pdf.save("parking_receipt.pdf");
    };

    // ================= DOWNLOAD PAYMENT HISTORY RECEIPT =================
    const downloadHistoryReceipt = (payment) => {
        const pdf = new jsPDF();
        pdf.setFontSize(20);
        pdf.text("Parking Payment Receipt", 20, 20);
        pdf.setFontSize(12);
        pdf.text(`Plate Number: ${payment.recordId?.carId?.plateNumber}`, 20, 40);
        pdf.text(`Parking Slot: ${payment.recordId?.slotId?.slotNumber}`, 20, 50);
        pdf.text(`Entry Time: ${new Date(payment.recordId?.entryTime).toLocaleString()}`, 20, 60);
        pdf.text(`Exit Time: ${new Date(payment.recordId?.exitTime).toLocaleString()}`, 20, 70);
        pdf.text(`Duration: ${payment.recordId?.duration} hour(s)`, 20, 80);
        pdf.text(`Amount Paid: ${payment.amount} RWF`, 20, 90);
        pdf.text(`Payment Date: ${new Date(payment.paymentDate).toLocaleString()}`, 20, 100);
        pdf.save(`receipt_${payment._id}.pdf`);
    };

    // ================= DELETE PAYMENT =================
    const handleDeletePayment = async (id) => {
        const confirmDelete = window.confirm("Are you sure you want to delete this receipt?");
        if (!confirmDelete) return;
        try {
            await deletePayment(id);
            alert("Receipt deleted successfully");
            loadData();
        } catch (err) {
            alert(err.message || "Delete failed");
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
            <div className="max-w-5xl mx-auto">
                <div className="bg-white rounded-3xl shadow-2xl p-8">
                    {/* HEADER with Back Button */}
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
                        <span className="text-4xl">💳</span>
                        <h2 className="text-3xl font-extrabold text-indigo-700">
                            Payments & Bill Generation
                        </h2>
                    </div>

                    {/* SELECT RECORD */}
                    <div className="bg-indigo-50 rounded-2xl p-6 mb-8 border border-indigo-100">
                        <h3 className="text-xl font-bold text-gray-800 mb-4">
                            📝 Select Parking Record
                        </h3>
                        <select
                            onChange={handleSelectRecord}
                            value={selectedRecord?._id || ""}
                            className="w-full md:w-96 px-4 py-3 rounded-xl border-2 border-indigo-200 bg-white outline-none"
                        >
                            <option value="">Select Completed Record</option>
                            {pendingRecords.map((record) => (
                                <option key={record._id} value={record._id}>
                                    {record.carId?.plateNumber} - {record.slotId?.slotNumber}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* BILL PREVIEW */}
                    {selectedRecord && (
                        <div className="bg-green-50 rounded-2xl border-2 border-green-200 p-6 mb-8 shadow-lg">
                            <h3 className="text-2xl font-bold text-gray-800 mb-4">
                                🧾 Generated Bill
                            </h3>
                            <div className="grid md:grid-cols-2 gap-4 mb-6">
                                <div className="bg-white rounded-xl p-4 shadow-sm">
                                    <p className="mb-3">
                                        <strong>Plate Number:</strong> {selectedRecord.carId?.plateNumber}
                                    </p>
                                    <p className="mb-3">
                                        <strong>Parking Slot:</strong> {selectedRecord.slotId?.slotNumber}
                                    </p>
                                    <p className="mb-3">
                                        <strong>Entry Time:</strong> {new Date(selectedRecord.entryTime).toLocaleString()}
                                    </p>
                                    <p>
                                        <strong>Exit Time:</strong> {new Date(selectedRecord.exitTime).toLocaleString()}
                                    </p>
                                </div>
                                <div className="bg-white rounded-xl p-4 shadow-sm">
                                    <p className="mb-3">
                                        <strong>Duration:</strong> {selectedRecord.duration} hour(s)
                                    </p>
                                    <p className="mb-3 text-green-700 font-bold text-xl">
                                        Amount: {selectedRecord.duration * 500} RWF
                                    </p>
                                    <p>
                                        <strong>Payment Date:</strong> {new Date().toLocaleString()}
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-4">
                                <button
                                    onClick={handlePayment}
                                    className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl"
                                >
                                    💳 Confirm Payment
                                </button>
                                <button
                                    onClick={downloadReceipt}
                                    className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl"
                                >
                                    📥 Download Receipt
                                </button>
                            </div>
                        </div>
                    )}

                    {/* PAYMENT HISTORY */}
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-4">
                            📋 Payment History
                        </h3>
                        {payments.length === 0 && (
                            <p className="text-center text-gray-500 py-8">
                                No payments found
                            </p>
                        )}
                        <div className="grid gap-5 md:grid-cols-2">
                            {payments.map((payment) => (
                                <div key={payment._id} className="bg-white rounded-2xl shadow-md border border-gray-100">
                                    <div className="p-5">
                                        <div className="border-b pb-2 mb-3">
                                            <span className="font-bold text-gray-800">💰 Payment Receipt</span>
                                        </div>
                                        <div className="space-y-2 text-sm">
                                            <p><strong>🚗 Plate:</strong> {payment.recordId?.carId?.plateNumber}</p>
                                            <p><strong>🅿️ Slot:</strong> {payment.recordId?.slotId?.slotNumber}</p>
                                            <p><strong>⏰ Entry:</strong> {new Date(payment.recordId?.entryTime).toLocaleString()}</p>
                                            <p><strong>🚪 Exit:</strong> {new Date(payment.recordId?.exitTime).toLocaleString()}</p>
                                            <p><strong>⏱ Duration:</strong> {payment.recordId?.duration} hrs</p>
                                            <p className="text-green-700 font-bold">💸 Amount Paid: {payment.amount} RWF</p>
                                            <p className="text-gray-500 text-xs">
                                                📅 Payment Date: {new Date(payment.paymentDate).toLocaleString()}
                                            </p>
                                        </div>
                                        <div className="flex gap-3 mt-5">
                                            <button
                                                onClick={() => downloadHistoryReceipt(payment)}
                                                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-xl font-semibold"
                                            >
                                                📥 Download
                                            </button>
                                            <button
                                                onClick={() => handleDeletePayment(payment._id)}
                                                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-xl font-semibold"
                                            >
                                                🗑 Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}