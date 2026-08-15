const express = require("express");
const compression = require("compression");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const mongoSanitize = require("express-mongo-sanitize");
const rateLimit = require("express-rate-limit");
const morgan = require("morgan");
const errorHandler = require("./middlewares/errorHandler");
const path = require("path");
const AppError = require("./utils/AppError");

const authRoutes = require("./routes/auth");
const tourRoutes = require("./routes/tour");
const bookingRoutes = require("./routes/booking");
const carouselRoutes = require("./routes/carousel");
const settingsRoutes = require("./routes/settings");
const socialRoutes = require("./routes/social");
const uploadRoutes = require("./routes/upload");
const paymentRoutes = require("./routes/payment");
const dashboardRoutes = require("./routes/dashboard");
const expenseRoutes = require("./routes/expense");
const reviewRoutes = require("./routes/review");
const wishlistRoutes = require("./routes/wishlist");

const app = express();

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((s) => s.trim())
  : ["http://localhost:3000"];

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) {
        cb(null, true);
      } else {
        cb(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

app.use(compression({ level: 6, threshold: 256 }));

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: "Too many requests, try again later" },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: false, limit: "10kb" }));
app.use(cookieParser());
app.use(mongoSanitize());

app.use((_req, res, next) => {
  res.removeHeader("X-Powered-By");
  next();
});

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/tours", tourRoutes);
app.use("/api/v1/bookings", bookingRoutes);
app.use("/api/v1/carousels", carouselRoutes);
app.use("/api/v1/settings", settingsRoutes);
app.use("/api/v1/social", socialRoutes);
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));
app.use("/api/v1/upload", uploadRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/admin/expenses", expenseRoutes);
app.use("/api/v1/reviews", reviewRoutes);
app.use("/api/v1/wishlist", wishlistRoutes);

app.get("/api/v1/health", (_req, res) => {
  res.json({
    success: true,
    message: "Travel Pakistan API is running",
    timestamp: new Date().toISOString(),
  });
});

app.all("*", (req, _res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

app.use(errorHandler);

module.exports = app;
