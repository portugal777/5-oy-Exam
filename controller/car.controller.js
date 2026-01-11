const CarSchema = require("../schema/car.schema");
const CustomErrorHandler = require("../utils/custom-error-handler");

// Create car (admin only)
const createCar = async (req, res, next) => {
  try {
    const {
      name,
      brand,
      model,
      year,
      price,
      color,
      mileage,
      fuel_type,
      transmission,
      engine,
      image_url,
      description,
      category_id,
    } = req.body;

    const car = await CarSchema.create({
      name,
      brand,
      model,
      year,
      price,
      color,
      mileage,
      fuel_type,
      transmission,
      engine,
      image_url,
      description,
      category_id,
      created_by: req.user.id,
    });

    const populatedCar = await CarSchema.findById(car._id)
      .populate("category_id", "name description")
      .populate("created_by", "username email");

    res.status(201).json({
      message: "Car created successfully",
      car: populatedCar,
    });
  } catch (error) {
    next(error);
  }
};

// Get all cars (any user)
const getAllCars = async (req, res, next) => {
  try {
    const { category_id, min_price, max_price, brand, fuel_type, sort } =
      req.query;

    const filter = {};

    if (category_id) {
      filter.category_id = category_id;
    }

    if (brand) {
      filter.brand = brand;
    }

    if (fuel_type) {
      filter.fuel_type = fuel_type;
    }

    if (min_price || max_price) {
      filter.price = {};
      if (min_price) filter.price.$gte = min_price;
      if (max_price) filter.price.$lte = max_price;
    }

    let sortOption = { createdAt: -1 };

    if (sort) {
      const sortFields = sort.split(",");
      sortOption = {};
      sortFields.forEach((field) => {
        const [key, order] = field.split(":");
        sortOption[key] = order === "asc" ? 1 : -1;
      });
    }

    const cars = await CarSchema.find(filter)
      .populate("category_id", "name description")
      .populate("created_by", "username email")
      .sort(sortOption);

    res.status(200).json({
      count: cars.length,
      cars,
    });
  } catch (error) {
    next(error);
  }
};

// Get cars by category
const getCarsByCategory = async (req, res, next) => {
  try {
    const { category_id } = req.params;

    const cars = await CarSchema.find({ category_id })
      .populate("category_id", "name description")
      .populate("created_by", "username email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: cars.length,
      cars,
    });
  } catch (error) {
    next(error);
  }
};

// Get single car
const getCar = async (req, res, next) => {
  try {
    const { id } = req.params;

    const car = await CarSchema.findById(id)
      .populate("category_id", "name description")
      .populate("created_by", "username email");

    if (!car) {
      throw CustomErrorHandler.NotFound("Car not found");
    }

    res.status(200).json({ car });
  } catch (error) {
    next(error);
  }
};

// Update car (admin only)
const updateCar = async (req, res, next) => {
  try {
    const { id } = req.params;

    const car = await CarSchema.findById(id);

    if (!car) {
      throw CustomErrorHandler.NotFound("Car not found");
    }

    // Protection: do not allow updating sensitive fields
    const updates = { ...req.body };
    delete updates.created_by;
    delete updates.likes;

    const updatedCar = await CarSchema.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    )
      .populate("category_id", "name description")
      .populate("created_by", "username email");

    res.status(200).json({
      message: "Car updated successfully",
      car: updatedCar,
    });
  } catch (error) {
    next(error);
  }
};

// Delete car (admin only)
const deleteCar = async (req, res, next) => {
  try {
    const { id } = req.params;

    const car = await CarSchema.findById(id);

    if (!car) {
      throw CustomErrorHandler.NotFound("Car not found");
    }

    await CarSchema.findByIdAndDelete(id);

    res.status(200).json({
      message: "Car deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Toggle like car (authenticated users)
const toggleLike = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const car = await CarSchema.findById(id);

    if (!car) {
      throw CustomErrorHandler.NotFound("Car not found");
    }

    const isLiked = car.likes.includes(userId);
    let updatedCar;

    if (isLiked) {
      // Unlike using atomic operator
      updatedCar = await CarSchema.findByIdAndUpdate(
        id,
        { $pull: { likes: userId } },
        { new: true }
      );
    } else {
      // Like using atomic operator
      updatedCar = await CarSchema.findByIdAndUpdate(
        id,
        { $addToSet: { likes: userId } },
        { new: true }
      );
    }

    res.status(200).json({
      message: isLiked ? "Car unliked successfully" : "Car liked successfully",
      liked: !isLiked,
      likesCount: updatedCar.likes.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCar,
  getAllCars,
  getCarsByCategory,
  getCar,
  updateCar,
  deleteCar,
  toggleLike,
};
