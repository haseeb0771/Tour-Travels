const Tour = require("../models/Tour");
const asyncHandler = require("../middlewares/asyncHandler");
const AppError = require("../utils/AppError");
const cache = require("../utils/cache");

const listFields = "title slug destination region price duration coverImage rating reviewCount badges maxGroupSize batches isFeatured status createdAt";

const getTours = asyncHandler(async (req, res) => {
  const { search, region, minPrice, maxPrice, duration, sort, featured } =
    req.query;

  const filter = {};

  if (req.user?.role !== "admin") {
    filter.status = "active";
  } else if (req.query.status) {
    filter.status = req.query.status;
  }

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { destination: { $regex: search, $options: "i" } },
      { region: { $regex: search, $options: "i" } },
    ];
  }

  if (region) filter.region = region;
  if (duration) filter.duration = { $regex: duration, $options: "i" };
  if (featured === "true") filter.isFeatured = true;

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  let sortOption = "-createdAt";
  if (sort === "price-asc") sortOption = "price";
  else if (sort === "price-desc") sortOption = "-price";
  else if (sort === "rating") sortOption = "-rating";
  else if (sort === "oldest") sortOption = "createdAt";

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 12));
  const skip = (page - 1) * limit;

  const [tours, total] = await Promise.all([
    Tour.find(filter)
      .select(listFields)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .lean(),
    Tour.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: tours.length,
    total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    tours,
  });
});

const getTour = asyncHandler(async (req, res) => {
  const cacheKey = `tour:slug:${req.params.slug}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json({ success: true, tour: cached });

  const tour = await Tour.findOne({ slug: req.params.slug })
    .select(listFields + " description galleryImages included excluded itinerary batches")
    .lean();

  if (!tour) {
    throw new AppError("Tour not found", 404);
  }

  cache.set(cacheKey, tour, 300);
  res.json({ success: true, tour });
});

const getTourById = asyncHandler(async (req, res) => {
  const cacheKey = `tour:id:${req.params.id}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json({ success: true, tour: cached });

  const tour = await Tour.findById(req.params.id)
    .select(listFields + " description galleryImages included excluded itinerary batches")
    .lean();

  if (!tour) {
    throw new AppError("Tour not found", 404);
  }

  cache.set(cacheKey, tour, 300);
  res.json({ success: true, tour });
});

const createTour = asyncHandler(async (req, res) => {
  const tour = await Tour.create(req.body);

  res.status(201).json({
    success: true,
    tour,
  });
});

const updateTour = asyncHandler(async (req, res) => {
  const tour = await Tour.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!tour) {
    throw new AppError("Tour not found", 404);
  }

  res.json({ success: true, tour });
});

const deleteTour = asyncHandler(async (req, res) => {
  const tour = await Tour.findByIdAndDelete(req.params.id);

  if (!tour) {
    throw new AppError("Tour not found", 404);
  }

  res.json({ success: true, message: "Tour deleted successfully" });
});

module.exports = {
  getTours,
  getTour,
  getTourById,
  createTour,
  updateTour,
  deleteTour,
};
