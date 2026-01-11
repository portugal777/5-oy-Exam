const CustomErrorHandler = require("../utils/custom-error-handler");
const logger = require("../utils/logger");

module.exports = function (err, req, res, next) {
  try {
    // Log error
    logger.error(`Error on ${req.method} ${req.path}`, {
      error: err.message,
      stack: err.stack,
      statusCode: err.status || 500,
      user: req.user?.email || "anonymous",
    });

    if (err instanceof CustomErrorHandler) {
      return res
        .status(err.status)
        .json({ message: err.message, error: err.errors });
    }

    if (err.name === "ValidationError") {
      const errorMessages = err.message.split(",");
      logger.warn(`Validation error: ${errorMessages.join(", ")}`);
      return res.status(400).json({
        message: errorMessages,
      });
    }

    if (err.code === 11000) {
      logger.warn(`Duplicate field: ${Object.keys(err.keyValue).join(", ")}`);
      return res.status(409).json({
        message: "Duplicate field value",
        fields: Object.keys(err.keyValue),
      });
    }

    if (err.name === "JsonWebTokenError") {
      logger.warn("Invalid token");
      return res.status(401).json({
        message: "Invalid token",
      });
    }

    if (err.name === "TokenExpiredError") {
      logger.warn("Token expired");
      return res.status(401).json({
        message: "Token expired",
      });
    }

    res.status(500).json({
      message: err.message,
    });
  } catch (error) {
    logger.error("Critical error in error handler", { error: error.message });
    res.status(500).json({
      message: error.message,
    });
  }
};
