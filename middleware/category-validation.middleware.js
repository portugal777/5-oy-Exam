const Joi = require("joi");
const CustomErrorHandler = require("../utils/custom-error-handler");

const categoryValidationMiddleware = (req, res, next) => {
  const schema = Joi.object({
    name: Joi.string().min(3).max(50).required().trim(),
    description: Joi.string().max(500).trim().allow(""),
  });

  const { error } = schema.validate(req.body);

  if (error) {
    throw CustomErrorHandler.BadRequest(error.details[0].message);
  }

  next();
};

module.exports = categoryValidationMiddleware;
