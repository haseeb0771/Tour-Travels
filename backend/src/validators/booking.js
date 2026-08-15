const Joi = require("joi");

const createBookingSchema = Joi.object({
  tourId: Joi.string().required(),
  batchId: Joi.string().required(),
  pickupLocation: Joi.object({
    city: Joi.string().allow("").default(""),
    time: Joi.string().allow("").default(""),
    locationName: Joi.string().allow("").default(""),
  }).default({}),
  bookingDate: Joi.date().iso().min("now").required(),
  seats: Joi.number().min(1).required(),
  customerName: Joi.string().trim().required(),
  customerEmail: Joi.string().email().trim().required(),
  customerPhone: Joi.string().trim().required(),
  paymentMethod: Joi.string()
    .valid("easypaisa", "jazzcash", "bank_transfer", "stripe", "")
    .default(""),
});

module.exports = { createBookingSchema };
