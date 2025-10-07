import { Request, Response } from "express";
import { body, validationResult } from "express-validator";
import passport from "passport";
import { registerUser, loginUser, sendResetLink, resetPassword } from "../services/authService";
import { generateToken } from "../utils/jwt";
import { User } from "../types";

const validateRegister = [
  body("name").trim().notEmpty().withMessage("Name cannot be empty"),
  body("email").isEmail().withMessage("Invalid email"),
  body("password")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters")
    .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/)
    .withMessage("Password must contain at least one letter and one number"),
];

const validateLogin = [
  body("email").isEmail().withMessage("Invalid email"),
  body("password").notEmpty().withMessage("Password cannot be empty"),
];

const validateForgotPassword = [
  body("email").isEmail().withMessage("Invalid email"),
];

const validateResetPassword = [
  body("token").notEmpty().withMessage("Token cannot be empty"),
  body("newPassword")
    .isLength({ min: 6 }).withMessage("New password must be at least 6 characters")
    .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/)
    .withMessage("New password must contain at least one letter and one number"),
];

export const register = [
  ...validateRegister,
  async (req: Request, res: Response) => {
    try {
      console.log("Register request body:", req.body); // Debug
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log("Validation errors:", errors.array()); // Debug
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, email, password } = req.body;
      const { user, token } = await registerUser(name, email, password);
      return res.status(201).json({
        user: { id: user._id, name, email, role: user.role },
        token,
      });
    } catch (error: any) {
      console.error("Register error:", error); // Debug
      if (error.message.includes("exists")) {
        return res.status(409).json({ message: "Email already in use" });
      }
      return res.status(400).json({ message: "Registration failed, please try again" });
    }
  },
];

// Các hàm khác giữ nguyên
export const login = [
  ...validateLogin,
  async (req: Request, res: Response) => {
    try {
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
    } catch (error: any) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
  },
];

export const googleAuth = passport.authenticate("google", { scope: ["profile", "email"] });

export const googleCallback = async (req: Request, res: Response) => {
  passport.authenticate("google", { session: false }, (err: Error | null, user: User | false) => {
    if (err || !user) {
      return res.redirect("/login?error=google_auth_failed");
    }
    const token = generateToken(user);
    return res.redirect(`/auth/success?token=${token}&user=${encodeURIComponent(JSON.stringify({ id: user._id, name: user.name, email: user.email, role: user.role }))}`);
  })(req, res);
};

export const facebookAuth = passport.authenticate("facebook", { scope: ["email"] });

export const facebookCallback = async (req: Request, res: Response) => {
  passport.authenticate("facebook", { session: false }, (err: Error | null, user: User | false) => {
    if (err || !user) {
      return res.redirect("/login?error=facebook_auth_failed");
    }
    const token = generateToken(user);
    return res.redirect(`/auth/success?token=${token}&user=${encodeURIComponent(JSON.stringify({ id: user._id, name: user.name, email: user.email, role: user.role }))}`);
  })(req, res);
};

export const forgotPassword = [
  ...validateForgotPassword,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email } = req.body;
      await sendResetLink(email);
      return res.json({ message: "Password reset link sent, please check your inbox" });
    } catch (error: any) {
      if (error.message.includes("not found")) {
        return res.status(404).json({ message: "Email not found" });
      }
      return res.status(500).json({ message: "System error, please try again later" });
    }
  },
];

export const doResetPassword = [
  ...validateResetPassword,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { token, newPassword } = req.body;
      await resetPassword(token, newPassword);
      return res.json({ message: "Password reset successfully" });
    } catch (error: any) {
      if (error.message.includes("expired")) {
        return res.status(400).json({ message: "Token has expired" });
      }
      if (error.message.includes("invalid")) {
        return res.status(400).json({ message: "Invalid token" });
      }
      return res.status(400).json({ message: "Password reset failed" });
    }
  },
];