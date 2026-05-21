const express = require("express");

const router = express.Router();

const {
    getDailyReport,
    getAllReports,
    getSlotUsageReport
} = require("../controllers/reportController");

// DAILY REPORT
router.get("/daily", getDailyReport);

// ALL REPORTS
router.get("/all", getAllReports);

// SLOT REPORT
router.get("/slots", getSlotUsageReport);

module.exports = router;