const { Router } = require("express");
const { getProfile } = require("../controller/profile.controller");
const checkAuth = require("../middleware/check-auth");

const profileRouter = Router();

profileRouter.get("/profile", checkAuth, getProfile);
profileRouter.get("/get-profile", checkAuth, getProfile);

module.exports = profileRouter;
