const AuthSchema = require("../schema/auth.schema");
const CategorySchema = require("../schema/category.schema");
const CarSchema = require("../schema/car.schema");
const CustomErrorHandler = require("../utils/custom-error-handler");

// Get profile
const getProfile = async (req, res, next) => {
  try {
    const user = await AuthSchema.findById(req.user.id).select(
      "username email role birth_year isVerified createdAt"
    );

    if (!user) {
      throw CustomErrorHandler.NotFound("User not found");
    }

    const responseData = {
      user,
    };

    // If admin or superadmin, show their added categories and cars
    if (user.role === "admin" || user.role === "superadmin") {
      const categories = await CategorySchema.find({
        created_by: req.user.id,
      }).sort({ createdAt: -1 });

      const cars = await CarSchema.find({
        created_by: req.user.id,
      })
        .populate("category_id", "name description")
        .sort({ createdAt: -1 });

      responseData.categories = {
        count: categories.length,
        data: categories,
      };
      responseData.cars = {
        count: cars.length,
        data: cars,
      };
    }

    // Always find liked cars
    const likedCars = await CarSchema.find({
      likes: req.user.id,
    })
      .populate("category_id", "name description")
      .populate("created_by", "username email")
      .sort({ createdAt: -1 });

    responseData.likedCars = {
      count: likedCars.length,
      data: likedCars,
    };

    res.status(200).json(responseData);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
};
