const express = require("express");
const router = express.Router();
const {
  createReview,
  getActiveReviews,
  getAllReviews,
  toggleReview,
  deleteReview,
} = require("../controllers/review");
const { protect, authorize, optionalAuth } = require("../middlewares/auth");

router.get("/", getActiveReviews);
router.post("/", optionalAuth, createReview);

router.get("/admin", protect, authorize("admin"), getAllReviews);
router.put("/admin/:id/toggle", protect, authorize("admin"), toggleReview);
router.delete("/admin/:id", protect, authorize("admin"), deleteReview);

module.exports = router;
