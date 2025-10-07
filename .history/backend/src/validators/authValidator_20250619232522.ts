import { body } from "express-validator";

export const validateRegister = [
  body("name").trim().notEmpty().withMessage("Name cannot be empty"),
  body("email").isEmail().withMessage("Invalid email"),
  body("password")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters")
    .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/)
    .withMessage("Password must contain at least one letter and one number"),
];

export const validateLogin = [
  body("email").isEmail().withMessage("Invalid email"),
  body("password").notEmpty().withMessage("Password cannot be empty"),
];

export const validateForgotPassword = [
  body("email").isEmail().withMessage("Invalid email"),
];

export const validateResetPassword = [
  body("token").notEmpty().withMessage("Token cannot be empty"),
  body("newPassword")
    .isLength({ min: 6 }).withMessage("New password must be at least 6 characters")
    .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/)
    .withMessage("New password must contain at least one letter and one number"),
];
