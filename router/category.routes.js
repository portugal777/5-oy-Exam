const { Router } = require("express");
const {
  createCategory,
  getAllCategories,
  getCategory,
  updateCategory,
  deleteCategory,
} = require("../controller/category.controller");
const categoryValidationMiddleware = require("../middleware/category-validation.middleware");
const authorization = require("../middleware/authorization");
const checkAuth = require("../middleware/check-auth");

const categoryRouter = Router();

// Admin routes (require authentication and admin role)
categoryRouter.post("/categories", checkAuth, authorization, categoryValidationMiddleware, createCategory);
categoryRouter.put("/categories/:id", checkAuth, authorization, categoryValidationMiddleware, updateCategory);
categoryRouter.delete("/categories/:id", checkAuth, authorization, deleteCategory);

// Public routes (any user can view)
categoryRouter.get("/categories", getAllCategories);
categoryRouter.get("/categories/:id", getCategory);

module.exports = categoryRouter;
