const User = require("../models/User");
const Booking = require("../models/Booking");
const asyncHandler = require("../middlewares/asyncHandler");
const AppError = require("../utils/AppError");
const {
  sendTokenCookies,
  verifyRefreshToken,
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/token");
const filterObj = require("../utils/filterObj");

const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError("Email already registered", 409);
  }

  const user = await User.create({ name, email, password, phone });

  sendTokenCookies(res, user);

  res.status(201).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError("Invalid email or password", 401);
  }

  sendTokenCookies(res, user);

  res.json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

const logout = asyncHandler(async (_req, res) => {
  res.cookie("accessToken", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0,
    path: "/",
  });

  res.cookie("refreshToken", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0,
    path: "/api/v1/auth/refresh",
  });

  res.json({ success: true, message: "Logged out successfully" });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id)
    .select("name email role phone isVerified createdAt")
    .lean();

  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.json({
    success: true,
    user,
  });
});

const refresh = asyncHandler(async (req, res) => {
  const token =
    req.cookies?.refreshToken ||
    (req.headers["x-refresh-token"]);

  if (!token) {
    throw new AppError("Refresh token not provided", 401);
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id, user.role);

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 90 * 24 * 60 * 60 * 1000,
    path: "/",
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 180 * 24 * 60 * 60 * 1000,
    path: "/api/v1/auth/refresh",
  });

  res.json({
    success: true,
    accessToken,
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const allowed = filterObj(req.body, "name", "phone");
  const user = await User.findByIdAndUpdate(req.user.id, allowed, {
    new: true,
    runValidators: true,
  });

  res.json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
    },
  });
});

const getAllUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select("-password -refreshToken -resetPasswordToken -resetPasswordExpire").sort("-createdAt").lean();

  const enriched = await Promise.all(
    users.map(async (u) => {
      const count = await Booking.countDocuments({ user: u._id });
      return { ...u, bookings: count };
    })
  );

  res.json({ success: true, count: enriched.length, users: enriched });
});

module.exports = { register, login, logout, getMe, refresh, updateProfile, getAllUsers };
