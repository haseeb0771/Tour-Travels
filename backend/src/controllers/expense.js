const asyncHandler = require("../middlewares/asyncHandler");
const AppError = require("../utils/AppError");
const BatchExpense = require("../models/BatchExpense");
const Tour = require("../models/Tour");
const Booking = require("../models/Booking");
const mongoose = require("mongoose");

exports.createExpense = asyncHandler(async (req, res) => {
  const { tourId, batchId, title, category, amount, paymentMethod, receiptUrl, expenseDate, notes } = req.body;

  if (!tourId || !batchId || !title || !category || amount === undefined) {
    throw new AppError("Missing required fields (tourId, batchId, title, category, amount)", 400);
  }

  const tour = await Tour.findById(tourId);
  if (!tour) throw new AppError("Tour not found", 404);

  const batch = tour.batches.id(batchId);
  if (!batch) throw new AppError("Batch not found", 404);

  const expense = await BatchExpense.create({
    tourId,
    batchId,
    title,
    category,
    amount,
    paymentMethod: paymentMethod || "Cash",
    receiptUrl: receiptUrl || "",
    expenseDate: expenseDate || new Date(),
    notes: notes || "",
    createdBy: req.user.id,
  });

  res.status(201).json({ success: true, expense });
});

exports.getExpenses = asyncHandler(async (req, res) => {
  const { tourId, batchId } = req.query;
  const filter = {};
  if (tourId) filter.tourId = tourId;
  if (batchId) filter.batchId = batchId;

  const expenses = await BatchExpense.find(filter)
    .sort({ expenseDate: -1 })
    .populate("createdBy", "name")
    .lean();

  res.json({ success: true, count: expenses.length, expenses });
});

exports.deleteExpense = asyncHandler(async (req, res) => {
  const expense = await BatchExpense.findById(req.params.id);
  if (!expense) throw new AppError("Expense not found", 404);

  await expense.deleteOne();
  res.json({ success: true, message: "Expense deleted" });
});

exports.getAnalytics = asyncHandler(async (req, res) => {
  const { tourId, batchId } = req.query;
  if (!tourId || !batchId) throw new AppError("tourId and batchId are required", 400);

  const tour = await Tour.findById(tourId);
  if (!tour) throw new AppError("Tour not found", 404);

  const batch = tour.batches.id(batchId);
  if (!batch) throw new AppError("Batch not found", 404);

  const confirmedCount = await Booking.countDocuments({
    tour: tourId,
    batchId,
    paymentStatus: "paid",
  });

  const totalRevenue = confirmedCount * tour.price;

  const expenseAgg = await BatchExpense.aggregate([
    { $match: { tourId: new mongoose.Types.ObjectId(tourId), batchId: new mongoose.Types.ObjectId(batchId) } },
    {
      $group: {
        _id: null,
        totalExpense: { $sum: "$amount" },
        categories: { $push: { category: "$category", amount: "$amount" } },
      },
    },
  ]);

  const totalExpense = expenseAgg[0]?.totalExpense || 0;
  const categories = expenseAgg[0]?.categories || [];

  const netProfit = totalRevenue - totalExpense;
  const profitMargin = totalRevenue > 0 ? parseFloat(((netProfit / totalRevenue) * 100).toFixed(1)) : 0;

  const catMap = {};
  categories.forEach((c) => {
    catMap[c.category] = (catMap[c.category] || 0) + c.amount;
  });

  const categoryBreakdown = Object.entries(catMap).map(([category, totalAmount]) => ({
    category,
    totalAmount,
    percentage: totalExpense > 0 ? parseFloat(((totalAmount / totalExpense) * 100).toFixed(1)) : 0,
  }));

  res.json({
    success: true,
    data: {
      totalRevenue,
      totalExpense,
      netProfit,
      profitMargin,
      categoryBreakdown,
      confirmedBookings: confirmedCount,
    },
  });
});
