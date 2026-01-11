const jwt = require("jsonwebtoken");
const CustomErrorHandler = require("../utils/custom-error-handler");

const checkAuth = (req, res, next) => {
  try {
    const access_token = req.cookies.access_token;

    if (!access_token) {
      throw CustomErrorHandler.UnAuthorized("Access token not found");
    }

    const decoded = jwt.verify(access_token, process.env.SECRET_KEY);
    req.user = decoded;

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = checkAuth;
