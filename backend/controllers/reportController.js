const Payment = require("../models/payment");


// ================= DAILY REPORT =================
const getDailyReport = async (req, res) => {

    try {

        const selectedDate = req.query.date
            ? new Date(req.query.date)
            : new Date();

        const start = new Date(selectedDate);
        start.setHours(0, 0, 0, 0);

        const end = new Date(selectedDate);
        end.setHours(23, 59, 59, 999);

        const payments = await Payment.find({
            paymentDate: {
                $gte: start,
                $lte: end
            }
        }).populate({
            path: "recordId",
            populate: [
                { path: "carId" },
                { path: "slotId" }
            ]
        });

        const totalRevenue = payments.reduce(
            (sum, payment) => sum + payment.amount,
            0
        );

        res.status(200).json({
            success: true,
            totalRevenue,
            totalPayments: payments.length,
            payments
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};


// ================= ALL REPORTS =================
const getAllReports = async (req, res) => {

    try {

        const payments = await Payment.find()
            .populate({
                path: "recordId",
                populate: [
                    { path: "carId" },
                    { path: "slotId" }
                ]
            })
            .sort({ paymentDate: -1 });

        const totalRevenue = payments.reduce(
            (sum, payment) => sum + payment.amount,
            0
        );

        res.status(200).json({
            success: true,
            totalRevenue,
            totalPayments: payments.length,
            payments
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};


// ================= SLOT USAGE REPORT =================
const getSlotUsageReport = async (req, res) => {

    try {

        const payments = await Payment.find()
            .populate({
                path: "recordId",
                populate: [
                    { path: "slotId" }
                ]
            });

        const slotUsage = {};

        payments.forEach((payment) => {

            const slot =
                payment.recordId?.slotId?.slotNumber || "Unknown";

            if (!slotUsage[slot]) {
                slotUsage[slot] = 0;
            }

            slotUsage[slot]++;
        });

        res.status(200).json({
            success: true,
            slotUsage
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};


module.exports = {
    getDailyReport,
    getAllReports,
    getSlotUsageReport
};