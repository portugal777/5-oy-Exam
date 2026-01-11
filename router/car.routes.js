const { Router } = require("express");
const {
  createCar,
  getAllCars,
  getCarsByCategory,
  getCar,
  updateCar,
  deleteCar,
  toggleLike,
} = require("../controller/car.controller");
const carValidationMiddleware = require("../middleware/car-validation.middleware");
const authorization = require("../middleware/authorization");
const checkAuth = require("../middleware/check-auth");

const carRouter = Router();

// Admin routes (require authentication and admin role)
carRouter.post("/cars", checkAuth, authorization, carValidationMiddleware, createCar);
carRouter.put("/cars/:id", checkAuth, authorization, carValidationMiddleware, updateCar);
carRouter.delete("/cars/:id", checkAuth, authorization, deleteCar);

// User routes (require authentication)
carRouter.post("/cars/:id/like", checkAuth, toggleLike);

// Public routes (any user can view)
carRouter.get("/cars", getAllCars);
carRouter.get("/cars/:id", getCar);
carRouter.get("/categories/:category_id/cars", getCarsByCategory);

module.exports = carRouter;
