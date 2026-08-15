const Carousel = require("../models/Carousel");
const asyncHandler = require("../middlewares/asyncHandler");
const AppError = require("../utils/AppError");

const getCarousels = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const carousels = await Carousel.find(filter).sort({ order: 1, createdAt: -1 });

  res.json({ success: true, carousels });
});

const getCarousel = asyncHandler(async (req, res) => {
  const carousel = await Carousel.findById(req.params.id);
  if (!carousel) throw new AppError("Carousel not found", 404);
  res.json({ success: true, carousel });
});

const createCarousel = asyncHandler(async (req, res) => {
  const carousel = await Carousel.create(req.body);
  res.status(201).json({ success: true, carousel });
});

const updateCarousel = asyncHandler(async (req, res) => {
  const carousel = await Carousel.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!carousel) throw new AppError("Carousel not found", 404);
  res.json({ success: true, carousel });
});

const deleteCarousel = asyncHandler(async (req, res) => {
  const carousel = await Carousel.findByIdAndDelete(req.params.id);
  if (!carousel) throw new AppError("Carousel not found", 404);
  res.json({ success: true, message: "Carousel deleted successfully" });
});

const reorderCarousels = asyncHandler(async (req, res) => {
  const { orders } = req.body;

  if (!Array.isArray(orders) || orders.length === 0) {
    throw new AppError("orders array is required", 400);
  }

  const ops = orders.map(({ _id, order }) => ({
    updateOne: {
      filter: { _id },
      update: { $set: { order } },
    },
  }));

  await Carousel.bulkWrite(ops);

  const carousels = await Carousel.find().sort({ order: 1, createdAt: -1 });
  res.json({ success: true, carousels });
});

module.exports = {
  getCarousels,
  getCarousel,
  createCarousel,
  updateCarousel,
  deleteCarousel,
  reorderCarousels,
};
