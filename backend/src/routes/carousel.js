const express = require("express");
const router = express.Router();
const {
  getCarousels,
  getCarousel,
  createCarousel,
  updateCarousel,
  deleteCarousel,
  reorderCarousels,
} = require("../controllers/carousel");
const { protect, authorize } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  createCarouselSchema,
  updateCarouselSchema,
} = require("../validators/carousel");

router.get("/", getCarousels);
router.get("/:id", getCarousel);

router.use(protect, authorize("admin"));

router.post("/reorder", reorderCarousels);
router.post("/", validate(createCarouselSchema), createCarousel);
router.put("/:id", validate(updateCarouselSchema), updateCarousel);
router.delete("/:id", deleteCarousel);

module.exports = router;
