const winston = require("winston");
const path = require("path");
require("winston-daily-rotate-file");

// Custom format for console
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.printf(({ level, message, timestamp }) => {
    return `${timestamp} [${level}]: ${message}`;
  })
);

// Custom format for files
const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// Daily rotate file transport for all logs
const allLogsTransport = new winston.transports.DailyRotateFile({
  filename: path.join(__dirname, "../logs/all-logs-%DATE%.log"),
  datePattern: "YYYY-MM-DD",
  maxSize: "20m",
  maxFiles: "14d",
  format: fileFormat,
});

// Daily rotate file transport for errors
const errorLogsTransport = new winston.transports.DailyRotateFile({
  filename: path.join(__dirname, "../logs/error-logs-%DATE%.log"),
  datePattern: "YYYY-MM-DD",
  level: "error",
  maxSize: "20m",
  maxFiles: "30d",
  format: fileFormat,
});

// Daily rotate file transport for warnings
const warningLogsTransport = new winston.transports.DailyRotateFile({
  filename: path.join(__dirname, "../logs/warning-logs-%DATE%.log"),
  datePattern: "YYYY-MM-DD",
  level: "warn",
  maxSize: "20m",
  maxFiles: "30d",
  format: fileFormat,
});

// Console transport
const consoleTransport = new winston.transports.Console({
  format: consoleFormat,
});

// Create logger instance
const logger = winston.createLogger({
  level: "info",
  transports: [
    allLogsTransport,
    errorLogsTransport,
    warningLogsTransport,
    consoleTransport,
  ],
});

// Log schema for saving logs to database
const LogSchema = require("../schema/log.schema");

// Helper to save logs to database
const saveLogToDatabase = async (level, message, meta = {}) => {
  try {
    await LogSchema.create({
      level,
      message,
      meta,
      timestamp: new Date(),
    });
  } catch (error) {
    logger.error("Failed to save log to database:", error);
  }
};

// Override logger methods to save to database as well
const originalError = logger.error;
logger.error = async (message, meta) => {
  originalError.call(logger, message, meta);
  await saveLogToDatabase("error", message, meta);
};

const originalWarn = logger.warn;
logger.warn = async (message, meta) => {
  originalWarn.call(logger, message, meta);
  await saveLogToDatabase("warn", message, meta);
};

const originalInfo = logger.info;
logger.info = async (message, meta) => {
  originalInfo.call(logger, message, meta);
  await saveLogToDatabase("info", message, meta);
};

const originalDebug = logger.debug;
logger.debug = async (message, meta) => {
  originalDebug.call(logger, message, meta);
  await saveLogToDatabase("debug", message, meta);
};

module.exports = logger;
