const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");
const {
  register,
  login,
  logout,
  getMe,
  refresh,
  updateProfile,
  getAllUsers,
} = require("../controllers/auth");
const { protect, authorize } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { registerSchema, loginSchema } = require("../validators/auth");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: "Too many attempts, please try again later" },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/register", authLimiter, validate(registerSchema), register);
router.post("/login", authLimiter, validate(loginSchema), login);
router.post("/logout", logout);
router.get("/me", protect, getMe);
router.post("/refresh", refresh);
router.patch("/profile", protect, updateProfile);
router.get("/users", protect, authorize("admin"), getAllUsers);

module.exports = router;
