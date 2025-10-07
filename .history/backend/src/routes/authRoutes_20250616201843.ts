import { Request, Response, NextFunction } from "express";
import { body, validationResult, ValidationChain } from "express-validator";
import passport from "passport";
import { registerUser, loginUser, sendResetLink, resetPassword } from "../services/authService";
import { generateToken } from "../utils/jwt";
import { User } from "../types";

// Utility to wrap async middleware
const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Validation middleware
const validateRegister: ValidationChain[] = [
  body("name").trim().notEmpty().withMessage("Name cannot be empty"),
  body("email").isEmail().withMessage("Invalid email"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/)
    .withMessage("Password must contain at least one letter and one number"),
];

const validateLogin: ValidationChain[] = [
  body("email").isEmail().withMessage("Invalid email"),
  body("password").notEmpty().withMessage("Password cannot be empty"),
];

const validateForgotPassword: ValidationChain[] = [
  body("email").isEmail().withMessage("Invalid email"),
];

const validateResetPassword: ValidationChain[] = [
  body("token").notEmpty().withMessage("Token cannot be empty"),
  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters")
    .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/)
    .withMessage("New password must contain at least one letter and one number"),
];

// Register
export const register: (ValidationChain | ((req: Request, res: Response, next: NextFunction) => void))[] = [
  ...validateRegister,
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password } = req.body;
    const { user, token } = await registerUser(name, email, password);
    return res.status(201).json({
      user: { id: user._id, name, email, role: user.role },
      token,
    });
  }),
];

// Login
export const login: (ValidationChain | ((req: Request, res: Response, next: NextFunction) => void))[] = [
  ...validateLogin,
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;
    const { user, token } = await loginUser(email, password);
    return res.json({
      user: { id: user._id, name: user.name, email, role: user.role },
      token,
    });
  }),
];

// Google Auth
export const googleAuth = passport.authenticate("google", { scope: ["profile", "email"] });

export const googleCallback = passport.authenticate("google", { session: false }, (err: Error | null, user: User | false, _info: any) => {
  return async (req: Request, res: Response) => {
    if (err || !user) {
      return res.redirect("/login?error=google_auth_failed");
    }
    const token = generateToken(user);
    return res.redirect(`/auth/success?token=${token}&user=${encodeURIComponent(JSON.stringify({ id: user._id, name: user.name, email: user.email, role: user.role }))}`);
  };
});

// Facebook Auth
export const facebookAuth = passport.authenticate("facebook", { scope: ["email"] });

export const facebookCallback = passport.authenticate("facebook", { session: false }, (err: Error | null, user: User | false, _info: any) => {
  return async (req: Request, res: Response) => {
    if (err || !user) {
      return res.redirect("/login?error=facebook_auth_failed");
    }
    const token = generateToken(user);
    return res.redirect(`/auth/success?token=${token}&user=${encodeURIComponent(JSON.stringify({ id: user._id, name: user.name, email: user.email, role: user.role }))}`);
  };
});

// Forgot Password
export const forgotPassword: (ValidationChain | ((req: Request, res: Response, next: NextFunction) => void))[] = [
  ...validateForgotPassword,
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email } = req.body;
    await sendResetLink(email);
    return res.json({ message: "Password reset link sent, please check your inbox" });
  }),
];

// Reset Password
export const doResetPassword: (ValidationChain | ((req: Request, res: Response, next: NextFunction) => void))[] = [
  ...validateResetPassword,
  asyncHandler(async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { token, newPassword } = req.body;
    await resetPassword(token, newPassword);
    return res.json({ message: "Password reset successfully" });
  }),
];