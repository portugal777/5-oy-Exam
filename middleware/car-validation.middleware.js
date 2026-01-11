const Joi = require("joi");
const CustomErrorHandler = require("../utils/custom-error-handler");

const carValidationMiddleware = (req, res, next) => {
  const schema = Joi.object({
    name: Joi.string().min(2).max(100).required().trim(),
    brand: Joi.string().min(2).max(50).required().trim(),
    model: Joi.string().min(1).max(50).required().trim(),
    year: Joi.number().min(1900).max(new Date().getFullYear() + 1).required(),
    price: Joi.number().min(0).required(),
    color: Joi.string().min(2).max(30).required().trim(),
    mileage: Joi.number().min(0).required(),
    fuel_type: Joi.string()
      .valid("petrol", "diesel", "electric", "hybrid", "gas")
      .required(),
    transmission: Joi.string()
      .valid("automatic", "manual", "cvt", "semi-automatic")
      .required(),
    engine: Joi.string().min(2).max(30).required().trim(),
    image_url: Joi.string().min(10).trim().allow(""),
    description: Joi.string().max(1000).trim().allow(""),
    category_id: Joi.string()
      .pattern(/^[0-9a-fA-F]{24}$/)
      .required(),
  });

  const { error } = schema.validate(req.body);

  if (error) {
    throw CustomErrorHandler.BadRequest(error.details[0].message);
  }

  next();
};

module.exports = carValidationMiddleware;
