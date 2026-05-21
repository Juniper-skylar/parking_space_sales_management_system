const Slot = require("../models/parkingSlot");
const ParkingRecord = require("../models/parkingRecord");
const Payment = require("../models/payment");

const getDashboardStats = async (req, res) => {
    try {
        // TOTAL SLOTS
        const totalSlots = await Slot.countDocuments();

        // OCCUPIED SLOTS
        const occupiedSlots = await Slot.countDocuments({ status: "Occupied" });

        // ACTIVE RECORDS
        const activeRecords = await ParkingRecord.countDocuments({ status: "active" });

        // TODAY REVENUE – filter payments created after start of today (00:00:00)
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const todayRevenueResult = await Payment.aggregate([
            { $match: { createdAt: { $gte: startOfDay } } },
            { $group: { _id: null, total: { $sum: "$amount" } } }
        ]);

        const todayRevenue = todayRevenueResult[0]?.total || 0;

        res.status(200).json({
            totalSlots,
            occupiedSlots,
            activeRecords,
            todayRevenue
        });
    } catch (error) {
        console.error("Dashboard stats error:", error);
        res.status(500).json({ message: "Failed to load dashboard stats" });
    }
};

module.exports = { getDashboardStats };