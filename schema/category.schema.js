const { Schema, model } = require("mongoose");

const Category = new Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      unique: true,
      trim: true,
      set: (value) => value.trim().toUpperCase(),
      minLength: [3, "Category name must be at least 3 characters"],
      maxLength: [50, "Category name must be at most 50 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxLength: [500, "Description must be at most 500 characters"],
    },
    created_by: {
      type: Schema.ObjectId,
      ref: "Auth",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const CategorySchema = model("Category", Category);
module.exports = CategorySchema;
