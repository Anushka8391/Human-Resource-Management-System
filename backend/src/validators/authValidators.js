const { body } = require("express-validator");

const loginValidation = [
  body("email")
    .isString()
    .withMessage("Email must be valid")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Email must be valid"),
  body("password").isString().bail().notEmpty().withMessage("Password is required"),
  body("role")
    .optional()
    .trim()
    .toLowerCase()
    .isIn(["admin", "employee"])
    .withMessage("Role must be admin or employee"),
];

module.exports = {
  loginValidation,
};
