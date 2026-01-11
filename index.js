require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db.config");
const logger = require("./utils/logger");

const uploadRouter = require("./router/upload.routes");
const authRouter = require("./router/auth.routes");
const adminRouter = require("./router/admin.routes");
const profileRouter = require("./router/profile.routes");
const categoryRouter = require("./router/category.routes");
const carRouter = require("./router/car.routes");
const errorMiddleware = require("./middleware/error.middleware");
const cookieParser = require("cookie-parser");
const authorization = require("./middleware/authorization");

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get("user-agent"),
  });
  next();
});

connectDB();

// routes
app.use(uploadRouter);
app.use(authRouter);
app.use(adminRouter);
app.use(profileRouter);
app.use(categoryRouter);
app.use(carRouter);

// error handler
app.use(errorMiddleware);

// static files
app.get("/admin", (req, res) => res.redirect("/admin/"));
app.use("/admin", authorization, express.static("admin-panel"));
app.use(express.static("public"));
app.use("/images", express.static("upload/images"));

const PORT = +process.env.PORT || 3000;

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  logger.error("Uncaught Exception:", error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  logger.error("Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});
