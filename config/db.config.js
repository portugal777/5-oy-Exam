const mongoose = require("mongoose");
const logger = require("../utils/logger");

async function connectDB() {
  try {
    await mongoose
      .connect(process.env.MONGO_URI)
      .then(() => logger.info("Connected to DB"))
      .catch((error) => {
        logger.error("Database connection error:", error);
        throw error;
      });
  } catch (error) {
    logger.error("Database connection failed:", error);
    process.exit(1);
  }
}

module.exports = connectDB;
