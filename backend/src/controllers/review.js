const asyncHandler = require("../middlewares/asyncHandler");
const AppError = require("../utils/AppError");
const Review = require("../models/Review");
const Tour = require("../models/Tour");
const mongoose = require("mongoose");

async function recalcTourRating(tourId) {
  const stats = await Review.aggregate([
    { $match: { tour: new mongoose.Types.ObjectId(tourId), isActive: true } },
    {
      $group: {
        _id: "$tour",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);
  const avg = stats[0]?.avgRating || 0;
  const count = stats[0]?.count || 0;
  await Tour.findByIdAndUpdate(tourId, {
    rating: parseFloat(avg.toFixed(1)),
    reviewCount: count,
  });
}

exports.createReview = asyncHandler(async (req, res) => {
  const { tour: tourId, name, location, rating, text } = req.body;

  if (!tourId || !name || !rating || !text) {
    throw new AppError("Tour, name, rating, and text are required", 400);
  }

  const tour = await Tour.findById(tourId);
  if (!tour) throw new AppError("Tour not found", 404);

  const review = await Review.create({
    tour: tourId,
    user: req.user?.id,
    name,
    location: location || "",
    rating,
    text,
  });

  await recalcTourRating(tourId);

  res.status(201).json({ success: true, review });
});

exports.getActiveReviews = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.tourId) filter.tour = req.query.tourId;

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 4));
  const skip = (page - 1) * limit;

  const [reviews, total] = await Promise.all([
    Review.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Review.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: reviews.length,
    total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    reviews,
  });
});

exports.getAllReviews = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.tourId) filter.tour = req.query.tourId;
  if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === "true";

  const reviews = await Review.find(filter)
    .sort({ createdAt: -1 })
    .populate("tour", "title slug")
    .populate("user", "name email")
    .lean();

  res.json({ success: true, count: reviews.length, reviews });
});

exports.toggleReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError("Review not found", 404);

  review.isActive = !review.isActive;
  await review.save();

  await recalcTourRating(review.tour);

  res.json({ success: true, review });
});

exports.deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError("Review not found", 404);

  const tourId = review.tour;
  await review.deleteOne();

  await recalcTourRating(tourId);

  res.json({ success: true, message: "Review deleted" });
});
