const mongoose = require("mongoose");

const batchExpenseSchema = new mongoose.Schema(
  {
    tourId: {
      type: mongoose.Schema.ObjectId,
      ref: "Tour",
      required: [true, "Tour reference is required"],
    },
    batchId: {
      type: mongoose.Schema.ObjectId,
      required: [true, "Batch reference is required"],
    },
    title: {
      type: String,
      required: [true, "Expense title is required"],
      trim: true,
    },
    category: {
      type: String,
      enum: [
        "Fuel & Tolls",
        "Accommodation",
        "Food & Refreshments",
        "Transport & Maintenance",
        "Tickets & Guides",
        "Misc & Contingency",
      ],
      required: [true, "Category is required"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0, "Amount must be positive"],
    },
    paymentMethod: {
      type: String,
      enum: ["Cash", "Bank Transfer", "JazzCash", "EasyPaisa", "Company Card"],
      default: "Cash",
    },
    receiptUrl: { type: String, default: "" },
    expenseDate: { type: Date, default: Date.now },
    notes: { type: String, default: "" },
    createdBy: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

batchExpenseSchema.index({ tourId: 1, batchId: 1 });

module.exports = mongoose.model("BatchExpense", batchExpenseSchema);
