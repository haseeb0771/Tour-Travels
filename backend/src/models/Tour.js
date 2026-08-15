const mongoose = require("mongoose");
const slugify = require("slugify");

const itinerarySchema = new mongoose.Schema(
  {
    day: { type: String, required: [true, "Day label is required"] },
    title: { type: String, required: [true, "Day title is required"], trim: true },
    description: { type: String, required: [true, "Day description is required"] },
  },
  { _id: false }
);

const pickupLocationSchema = new mongoose.Schema(
  {
    city: { type: String, required: true },
    time: { type: String, required: true },
    locationName: { type: String, required: true },
  },
  { _id: false }
);

const batchSchema = new mongoose.Schema(
  {
    startDate: { type: Date, required: [true, "Batch start date is required"] },
    endDate: { type: Date, required: [true, "Batch end date is required"] },
    totalSeats: { type: Number, required: true, min: [1, "At least 1 seat required"] },
    bookedSeats: { type: Number, default: 0, min: 0 },
    pickupLocations: { type: [pickupLocationSchema], default: [] },
    status: {
      type: String,
      enum: ["Upcoming", "In Progress", "Completed", "Sold Out"],
      default: "Upcoming",
    },
  },
  { _id: true }
);

const tourSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Tour title is required"],
      trim: true,
      minlength: [5, "Title must be at least 5 characters"],
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    slug: { type: String, unique: true },
    description: {
      type: String,
      required: [true, "Description is required"],
      minlength: [20, "Description must be at least 20 characters"],
    },
    destination: { type: String, required: [true, "Destination is required"], trim: true },
    region: { type: String, required: [true, "Region is required"], trim: true },
    price: { type: Number, required: [true, "Price is required"], min: [0, "Price must be positive"] },
    duration: { type: String, required: [true, "Duration is required"] },
    coverImage: { type: String, required: [true, "Cover image is required"] },
    galleryImages: [String],
    included: [String],
    excluded: [String],
    itinerary: {
      type: [itinerarySchema],
      validate: {
        validator: (v) => v.length > 0,
        message: "At least one itinerary entry is required",
      },
    },
    maxGroupSize: {
      type: Number,
      required: [true, "Max group size is required"],
      min: [1, "Must allow at least 1 guest"],
    },
    batches: { type: [batchSchema], default: [] },
    isFeatured: { type: Boolean, default: false },
    status: { type: String, enum: ["active", "draft"], default: "active" },
    badges: [String],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

tourSchema.index({ status: 1, isFeatured: -1 });
tourSchema.index({ price: 1 });
tourSchema.index({ region: 1 });
tourSchema.index({ title: "text", destination: "text", region: "text" });
tourSchema.index({ createdAt: -1 });
tourSchema.index({ "batches.startDate": 1 });
tourSchema.index({ "batches.status": 1 });

tourSchema.pre("save", function (next) {
  if (this.isModified("title")) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  next();
});

tourSchema.virtual("bookings", {
  ref: "Booking",
  foreignField: "tour",
  localField: "_id",
});

module.exports = mongoose.model("Tour", tourSchema);
