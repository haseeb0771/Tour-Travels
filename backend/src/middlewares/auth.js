const { verifyAccessToken, verifyRefreshToken } = require("../utils/token");
const AppError = require("../utils/AppError");
const User = require("../models/User");

const protect = async (req, _res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      (req.headers.authorization?.startsWith("Bearer")
        ? req.headers.authorization.split(" ")[1]
        : null);

    if (!token) {
      throw new AppError("Not authenticated. Please log in.", 401);
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      throw new AppError("User no longer exists.", 401);
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
      return next(new AppError("Invalid or expired token.", 401));
    }
    next(err);
  }
};

const authorize = (...roles) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError("Not authenticated.", 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError("You do not have permission to perform this action.", 403)
      );
    }
    next();
  };
};

const optionalAuth = async (req, _res, next) => {
  try {
    const token = req.cookies?.accessToken;
    if (token) {
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.id).select("-password");
      if (user) req.user = user;
    }
  } catch {
    // no-op — user stays undefined
  }
  next();
};

module.exports = { protect, authorize, optionalAuth };
