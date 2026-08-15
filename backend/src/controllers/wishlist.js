const asyncHandler = require("../middlewares/asyncHandler");
const AppError = require("../utils/AppError");
const User = require("../models/User");
const Tour = require("../models/Tour");
const mongoose = require("mongoose");

exports.getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id)
    .populate("wishlist", "title slug price coverImage duration destination rating reviewCount")
    .lean();

  res.json({ success: true, count: user.wishlist.length, tours: user.wishlist });
});

exports.addToWishlist = asyncHandler(async (req, res) => {
  const tour = await Tour.findById(req.params.tourId);
  if (!tour) throw new AppError("Tour not found", 404);

  const user = await User.findById(req.user.id);
  if (user.wishlist.some((id) => id.toString() === req.params.tourId)) {
    return res.json({ success: true, message: "Already in wishlist" });
  }

  user.wishlist.push(new mongoose.Types.ObjectId(req.params.tourId));
  await user.save();

  res.json({ success: true, message: "Added to wishlist" });
});

exports.removeFromWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  user.wishlist = user.wishlist.filter((id) => id.toString() !== req.params.tourId);
  await user.save();

  res.json({ success: true, message: "Removed from wishlist" });
});
