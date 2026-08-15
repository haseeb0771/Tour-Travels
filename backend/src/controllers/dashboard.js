const asyncHandler = require("../middlewares/asyncHandler");
const Booking = require("../models/Booking");
const Tour = require("../models/Tour");
const User = require("../models/User");

exports.getStats = asyncHandler(async (_req, res) => {
  const now = new Date();
  const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [
    totalBookings,
    thisMonthBookings,
    lastMonthBookings,
    revenueResult,
    thisMonthRevenueResult,
    lastMonthRevenueResult,
    activeTours,
    totalUsers,
    thisMonthUsers,
    lastMonthUsers,
  ] = await Promise.all([
    Booking.countDocuments(),
    Booking.countDocuments({ createdAt: { $gte: startOfThisMonth } }),
    Booking.countDocuments({ createdAt: { $gte: startOfLastMonth, $lt: startOfThisMonth } }),
    Booking.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]),
    Booking.aggregate([
      { $match: { paymentStatus: "paid", createdAt: { $gte: startOfThisMonth } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]),
    Booking.aggregate([
      { $match: { paymentStatus: "paid", createdAt: { $gte: startOfLastMonth, $lt: startOfThisMonth } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]),
    Tour.countDocuments({ status: "active" }),
    User.countDocuments(),
    User.countDocuments({ createdAt: { $gte: startOfThisMonth } }),
    User.countDocuments({ createdAt: { $gte: startOfLastMonth, $lt: startOfThisMonth } }),
  ]);

  const revenue = revenueResult[0]?.total || 0;
  const thisMonthRevenue = thisMonthRevenueResult[0]?.total || 0;
  const lastMonthRevenue = lastMonthRevenueResult[0]?.total || 0;

  const calcChange = (current, previous) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return parseFloat((((current - previous) / previous) * 100).toFixed(1));
  };

  const toursLastMonth = await Tour.countDocuments({
    status: "active",
    createdAt: { $lt: startOfThisMonth },
  });
  const toursThisMonth = await Tour.countDocuments({
    status: "active",
    createdAt: { $gte: startOfThisMonth },
  });

  res.json({
    success: true,
    data: {
      totalBookings,
      revenue,
      activeTours,
      totalUsers,
      revenueChange: calcChange(thisMonthRevenue, lastMonthRevenue),
      bookingsChange: calcChange(thisMonthBookings, lastMonthBookings),
      toursChange: calcChange(toursThisMonth + toursLastMonth, toursLastMonth),
      usersChange: calcChange(thisMonthUsers, lastMonthUsers),
    },
  });
});

exports.getMonthlyTrend = asyncHandler(async (req, res) => {
  const months = Math.min(24, Math.max(1, parseInt(req.query.months, 10) || 12));
  const today = new Date();

  const userPipeline = [
    {
      $group: {
        _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ];

  const bookingPipeline = [
    {
      $group: {
        _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
        count: { $sum: 1 },
        revenue: { $sum: "$totalAmount" },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ];

  const [userData, bookingData] = await Promise.all([
    User.aggregate(userPipeline),
    Booking.aggregate(bookingPipeline),
  ]);

  const monthsArr = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    monthsArr.push({ year: d.getFullYear(), month: d.getMonth() + 1, label: d.toLocaleDateString("en-US", { month: "short", year: "2-digit" }) });
  }

  const users = monthsArr.map((m) => {
    const match = userData.find((u) => u._id.year === m.year && u._id.month === m.month);
    return { month: m.label, count: match?.count || 0 };
  });

  const bookings = monthsArr.map((m) => {
    const match = bookingData.find((b) => b._id.year === m.year && b._id.month === m.month);
    return { month: m.label, count: match?.count || 0, revenue: match?.revenue || 0 };
  });

  res.json({ success: true, data: { users, bookings } });
});

exports.getRecentBookings = asyncHandler(async (_req, res) => {
  const bookings = await Booking.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate({ path: "tour", select: "title" })
    .populate({ path: "user", select: "name" })
    .lean();

  const mapped = bookings.map((b) => ({
    id: b._id,
    tour: b.tour?.title || "Unknown Tour",
    customer: b.customerName || b.user?.name || "Unknown",
    amount: b.totalAmount,
    status: b.paymentStatus,
  }));

  res.json({ success: true, data: mapped });
});
