const express = require("express");
const router = express.Router();
const {
  getTours,
  getTour,
  getTourById,
  createTour,
  updateTour,
  deleteTour,
} = require("../controllers/tour");
const { protect, authorize, optionalAuth } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const {
  createTourSchema,
  updateTourSchema,
} = require("../validators/tour");

router.get("/", optionalAuth, getTours);
router.get("/slug/:slug", getTour);
router.get("/:id", getTourById);

router.use(protect, authorize("admin"));

router.post("/", validate(createTourSchema), createTour);
router.put("/:id", validate(updateTourSchema), updateTour);
router.delete("/:id", deleteTour);

module.exports = router;
