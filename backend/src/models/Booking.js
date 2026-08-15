const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    tour: {
      type: mongoose.Schema.ObjectId,
      ref: "Tour",
      required: [true, "Tour reference is required"],
    },
    user: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    batchId: {
      type: mongoose.Schema.ObjectId,
      required: [true, "Batch reference is required"],
    },
    pickupLocation: {
      city: { type: String, default: "" },
      time: { type: String, default: "" },
      locationName: { type: String, default: "" },
    },
    bookingDate: {
      type: Date,
      required: [true, "Booking date is required"],
    },
    seats: {
      type: Number,
      required: [true, "Number of seats is required"],
      min: [1, "At least 1 seat must be booked"],
    },
    totalAmount: {
      type: Number,
      required: [true, "Total amount is required"],
      min: [0, "Total amount must be positive"],
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "cancelled"],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: ["easypaisa", "jazzcash", "bank_transfer", "stripe", ""],
      default: "",
    },
    customerName: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
    },
    customerEmail: {
      type: String,
      required: [true, "Customer email is required"],
      lowercase: true,
    },
    customerPhone: {
      type: String,
      required: [true, "Customer phone is required"],
    },
    transactionId: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

bookingSchema.index({ tour: 1 });
bookingSchema.index({ user: 1 });
bookingSchema.index({ batchId: 1 });
bookingSchema.index({ paymentStatus: 1 });

bookingSchema.pre(/^find/, function (next) {
  this.populate([
    { path: "tour", select: "title slug price coverImage duration destination batches" },
    { path: "user", select: "name email phone" },
  ]);
  next();
});

module.exports = mongoose.model("Booking", bookingSchema);
