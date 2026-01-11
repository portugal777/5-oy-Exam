const Joi = require("joi");
const CustomErrorHandler = require("../utils/custom-error-handler");

const changePasswordValidation = (req, res, next) => {
  const schema = Joi.object({
    old_password: Joi.string()
      .min(8)
      .required()
      .trim()
      .messages({
        "string.min": "Password must be at least 8 characters long",
        "any.required": "Old password is required",
      }),
    new_password: Joi.string()
      .min(8)
      .required()
      .trim()
      .messages({
        "string.min": "Password must be at least 8 characters long",
        "any.required": "New password is required",
      }),
  });

  const { error } = schema.validate(req.body);

  if (error) {
    throw CustomErrorHandler.BadRequest(error.details[0].message);
  }

  next();
};

module.exports = changePasswordValidation;
