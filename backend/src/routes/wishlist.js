const express = require("express");
const router = express.Router();
const { getWishlist, addToWishlist, removeFromWishlist } = require("../controllers/wishlist");
const { protect } = require("../middlewares/auth");

router.get("/", protect, getWishlist);
router.post("/:tourId", protect, addToWishlist);
router.delete("/:tourId", protect, removeFromWishlist);

module.exports = router;
