const express = require("express");
const router = express.Router();
const { testConnection, publish } = require("../controllers/social");
const { protect, authorize } = require("../middlewares/auth");

router.use(protect, authorize("admin"));

router.post("/test-connection", testConnection);
router.post("/publish", publish);

module.exports = router;
