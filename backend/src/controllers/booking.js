const Booking = require("../models/Booking");
const Tour = require("../models/Tour");
const asyncHandler = require("../middlewares/asyncHandler");
const AppError = require("../utils/AppError");

const createBooking = asyncHandler(async (req, res) => {
  const { tourId, batchId, pickupLocation, bookingDate, seats, customerName, customerEmail, customerPhone, paymentMethod } =
    req.body;

  if (!batchId) {
    throw new AppError("Batch selection is required", 400);
  }

  const tour = await Tour.findById(tourId);
  if (!tour) throw new AppError("Tour not found", 404);
  if (tour.status !== "active") throw new AppError("This tour is not available for booking", 400);

  const batch = tour.batches.id(batchId);
  if (!batch) throw new AppError("Batch not found", 404);
  if (batch.status === "Sold Out" || batch.status === "Completed") {
    throw new AppError(`This batch is ${batch.status}`, 400);
  }

  const remaining = batch.totalSeats - batch.bookedSeats;
  if (seats > remaining) {
    throw new AppError(`Only ${remaining} seat(s) available in this batch`, 400);
  }

  const totalAmount = tour.price * seats;

  const result = await Tour.findOneAndUpdate(
    {
      _id: tourId,
      "batches._id": batchId,
      "batches.bookedSeats": batch.bookedSeats,
    },
    { $inc: { "batches.$.bookedSeats": seats } },
    { new: true }
  );

  if (!result) {
    throw new AppError("Seat conflict detected. Please refresh and try again.", 409);
  }

  const updatedBatch = result.batches.id(batchId);
  if (updatedBatch.bookedSeats >= updatedBatch.totalSeats) {
    await Tour.findOneAndUpdate(
      { _id: tourId, "batches._id": batchId },
      { $set: { "batches.$.status": "Sold Out" } }
    );
  }

  const booking = await Booking.create({
    tour: tourId,
    user: req.user.id,
    batchId,
    pickupLocation: pickupLocation || {},
    bookingDate,
    seats,
    totalAmount,
    customerName,
    customerEmail,
    customerPhone,
    paymentMethod: paymentMethod || "",
  });

  res.status(201).json({ success: true, booking });
});

const getUserBookings = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    Booking.find({ user: req.user.id }).sort("-createdAt").skip(skip).limit(limit),
    Booking.countDocuments({ user: req.user.id }),
  ]);

  res.json({
    success: true,
    count: bookings.length,
    total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    bookings,
  });
});

const getAllBookings = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
  if (req.query.tourId) filter.tour = req.query.tourId;

  const [bookings, total] = await Promise.all([
    Booking.find(filter).sort("-createdAt").skip(skip).limit(limit),
    Booking.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: bookings.length,
    total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    bookings,
  });
});

const updateBookingStatus = asyncHandler(async (req, res) => {
  const { paymentStatus } = req.body;

  if (!["pending", "paid", "cancelled"].includes(paymentStatus)) {
    throw new AppError("Invalid payment status", 400);
  }

  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new AppError("Booking not found", 404);

  const prevStatus = booking.paymentStatus;
  booking.paymentStatus = paymentStatus;
  await booking.save();

  if (paymentStatus === "cancelled" && prevStatus !== "cancelled") {
    await Tour.findOneAndUpdate(
      { _id: booking.tour, "batches._id": booking.batchId },
      { $inc: { "batches.$.bookedSeats": -booking.seats } }
    );
  }

  res.json({ success: true, booking });
});

module.exports = {
  createBooking,
  getUserBookings,
  getAllBookings,
  updateBookingStatus,
};
