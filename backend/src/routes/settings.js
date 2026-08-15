const express = require("express");
const router = express.Router();
const { getSettings, updateSettings } = require("../controllers/settings");
const { protect, authorize } = require("../middlewares/auth");

router.get("/", getSettings);
router.put("/", protect, authorize("admin"), updateSettings);

module.exports = router;
