const Joi = require("joi");

const itineraryItemSchema = Joi.object({
  day: Joi.string().required(),
  title: Joi.string().trim().required(),
  description: Joi.string().required(),
});

const pickupLocationSchema = Joi.object({
  city: Joi.string().required(),
  time: Joi.string().required(),
  locationName: Joi.string().required(),
});

const batchSchema = Joi.object({
  startDate: Joi.date().required(),
  endDate: Joi.date().required(),
  totalSeats: Joi.number().integer().min(1).required(),
  pickupLocations: Joi.array().items(pickupLocationSchema).default([]),
});

const createTourSchema = Joi.object({
  title: Joi.string().trim().min(5).max(120).required(),
  description: Joi.string().min(20).required(),
  destination: Joi.string().trim().required(),
  region: Joi.string().trim().required(),
  price: Joi.number().min(0).required(),
  duration: Joi.string().required(),
  coverImage: Joi.string().uri().required(),
  galleryImages: Joi.array().items(Joi.string().uri()).default([]),
  included: Joi.array().items(Joi.string()).default([]),
  excluded: Joi.array().items(Joi.string()).default([]),
  itinerary: Joi.array().items(itineraryItemSchema).min(1).required(),
  maxGroupSize: Joi.number().min(1).required(),
  isFeatured: Joi.boolean().default(false),
  status: Joi.string().valid("active", "draft").default("active"),
  badges: Joi.array().items(Joi.string()).default([]),
  batches: Joi.array().items(batchSchema).default([]),
});

const updateTourSchema = Joi.object({
  title: Joi.string().trim().min(5).max(120),
  description: Joi.string().min(20),
  destination: Joi.string().trim(),
  region: Joi.string().trim(),
  price: Joi.number().min(0),
  duration: Joi.string(),
  coverImage: Joi.string().uri(),
  galleryImages: Joi.array().items(Joi.string().uri()),
  included: Joi.array().items(Joi.string()),
  excluded: Joi.array().items(Joi.string()),
  itinerary: Joi.array().items(itineraryItemSchema).min(1),
  maxGroupSize: Joi.number().min(1),
  isFeatured: Joi.boolean(),
  status: Joi.string().valid("active", "draft"),
  badges: Joi.array().items(Joi.string()),
  batches: Joi.array().items(batchSchema),
}).min(1);

module.exports = { createTourSchema, updateTourSchema };
