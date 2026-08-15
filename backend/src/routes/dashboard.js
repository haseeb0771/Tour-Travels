const express = require("express");
const router = express.Router();
const { getStats, getRecentBookings, getMonthlyTrend } = require("../controllers/dashboard");
const { protect, authorize } = require("../middlewares/auth");

router.get("/stats", protect, authorize("admin"), getStats);
router.get("/recent-bookings", protect, authorize("admin"), getRecentBookings);
router.get("/monthly-trend", protect, authorize("admin"), getMonthlyTrend);

module.exports = router;
