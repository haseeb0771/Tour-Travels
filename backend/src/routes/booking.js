const express = require("express");
const router = express.Router();
const {
  createBooking,
  getUserBookings,
  getAllBookings,
  updateBookingStatus,
} = require("../controllers/booking");
const { protect, authorize } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { createBookingSchema } = require("../validators/booking");

router.post("/", protect, validate(createBookingSchema), createBooking);
router.get("/my-bookings", protect, getUserBookings);

router.get("/", protect, authorize("admin"), getAllBookings);
router.patch("/:id/status", protect, authorize("admin"), updateBookingStatus);

module.exports = router;
