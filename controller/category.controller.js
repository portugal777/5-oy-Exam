const CategorySchema = require("../schema/category.schema");
const CustomErrorHandler = require("../utils/custom-error-handler");

// Create category (admin only)
const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const existingCategory = await CategorySchema.findOne({ name: name.toUpperCase() });

    if (existingCategory) {
      throw CustomErrorHandler.AlreadyExist("Category already exists");
    }

    const category = await CategorySchema.create({
      name,
      description,
      created_by: req.user.id,
    });

    res.status(201).json({
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    next(error);
  }
};

// Get all categories (any user)
const getAllCategories = async (req, res, next) => {
  try {
    const categories = await CategorySchema.find()
      .populate("created_by", "username email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: categories.length,
      categories,
    });
  } catch (error) {
    next(error);
  }
};

// Get single category
const getCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await CategorySchema.findById(id).populate(
      "created_by",
      "username email"
    );

    if (!category) {
      throw CustomErrorHandler.NotFound("Category not found");
    }

    res.status(200).json({ category });
  } catch (error) {
    next(error);
  }
};

// Update category (admin only)
const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const category = await CategorySchema.findById(id);

    if (!category) {
      throw CustomErrorHandler.NotFound("Category not found");
    }

    if (name && name.toUpperCase() !== category.name) {
      const existingCategory = await CategorySchema.findOne({
        name: name.toUpperCase(),
        _id: { $ne: id },
      });

      if (existingCategory) {
        throw CustomErrorHandler.AlreadyExist("Category name already exists");
      }
    }

    const updatedCategory = await CategorySchema.findByIdAndUpdate(
      id,
      { name, description },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: "Category updated successfully",
      category: updatedCategory,
    });
  } catch (error) {
    next(error);
  }
};

// Delete category (admin only)
const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await CategorySchema.findById(id);

    if (!category) {
      throw CustomErrorHandler.NotFound("Category not found");
    }

    await CategorySchema.findByIdAndDelete(id);

    res.status(200).json({
      message: "Category deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCategory,
  getAllCategories,
  getCategory,
  updateCategory,
  deleteCategory,
};
