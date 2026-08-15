const express = require("express");
const router = express.Router();
const { initiatePayment, getActiveMethods, confirmStripePayment, jazzcashCallback } = require("../controllers/payment");
const { protect } = require("../middlewares/auth");

router.get("/active-methods", getActiveMethods);
router.post("/initiate", protect, initiatePayment);
router.post("/stripe/confirm", protect, confirmStripePayment);
router.post("/jazzcash/callback", jazzcashCallback);

module.exports = router;
