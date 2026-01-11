const { Schema, model } = require("mongoose");

const LogSchema = new Schema(
  {
    level: {
      type: String,
      enum: ["error", "warn", "info", "debug"],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    meta: {
      type: Object,
      default: {},
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = model("Log", LogSchema);
