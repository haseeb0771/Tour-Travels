const Joi = require("joi");

const createCarouselSchema = Joi.object({
  title: Joi.string().trim().required(),
  image: Joi.string().uri().required(),
  subtitle: Joi.string().trim().allow("").default(""),
  description: Joi.string().trim().allow("").default(""),
  rating: Joi.number().min(0).max(5).default(0),
  location: Joi.string().trim().allow("").default(""),
  link: Joi.string().allow("").default(""),
  order: Joi.number().integer().min(0).default(0),
  status: Joi.string().valid("active", "inactive").default("active"),
});

const updateCarouselSchema = Joi.object({
  title: Joi.string().trim(),
  image: Joi.string().uri(),
  subtitle: Joi.string().trim().allow(""),
  description: Joi.string().trim().allow(""),
  rating: Joi.number().min(0).max(5),
  location: Joi.string().trim().allow(""),
  link: Joi.string().allow(""),
  order: Joi.number().integer().min(0),
  status: Joi.string().valid("active", "inactive"),
}).min(1);

module.exports = { createCarouselSchema, updateCarouselSchema };
