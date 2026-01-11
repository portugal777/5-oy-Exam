const { Schema, model } = require("mongoose");

const Car = new Schema(
  {
    name: {
      type: String,
      required: [true, "Car name is required"],
      trim: true,
      minLength: [2, "Car name must be at least 2 characters"],
      maxLength: [100, "Car name must be at most 100 characters"],
    },
    brand: {
      type: String,
      required: [true, "Car brand is required"],
      trim: true,
      minLength: [2, "Brand must be at least 2 characters"],
      maxLength: [50, "Brand must be at most 50 characters"],
    },
    model: {
      type: String,
      required: [true, "Car model is required"],
      trim: true,
      minLength: [1, "Model must be at least 1 character"],
      maxLength: [50, "Model must be at most 50 characters"],
    },
    year: {
      type: Number,
      required: [true, "Year is required"],
      min: [1900, "Year must be at least 1900"],
      max: [new Date().getFullYear() + 1, "Year cannot be in the distant future"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price must be greater than or equal to 0"],
    },
    color: {
      type: String,
      required: [true, "Color is required"],
      trim: true,
      minLength: [2, "Color must be at least 2 characters"],
      maxLength: [30, "Color must be at most 30 characters"],
    },
    mileage: {
      type: Number,
      required: [true, "Mileage is required"],
      min: [0, "Mileage must be greater than or equal to 0"],
    },
    fuel_type: {
      type: String,
      required: [true, "Fuel type is required"],
      enum: {
        values: ["petrol", "diesel", "electric", "hybrid", "gas"],
        message: "{VALUE} is not a valid fuel type",
      },
    },
    transmission: {
      type: String,
      required: [true, "Transmission is required"],
      enum: {
        values: ["automatic", "manual", "cvt", "semi-automatic"],
        message: "{VALUE} is not a valid transmission type",
      },
    },
    engine: {
      type: String,
      required: [true, "Engine is required"],
      trim: true,
      minLength: [2, "Engine must be at least 2 characters"],
      maxLength: [30, "Engine must be at most 30 characters"],
    },
    image_url: {
      type: String,
      required: false,
      minLength: [10, "Image URL must be at least 10 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxLength: [1000, "Description must be at most 1000 characters"],
    },
    category_id: {
      type: Schema.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },
    created_by: {
      type: Schema.ObjectId,
      ref: "Auth",
      required: true,
    },
    likes: [
      {
        type: Schema.ObjectId,
        ref: "Auth",
      },
    ],
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const CarSchema = model("Car", Car);
module.exports = CarSchema;
