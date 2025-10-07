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

export const processAuth = [
  // Kết hợp validation
  ...validateRegister,
  ...validateLogin,
  ...validateForgotPassword,
  ...validateResetPassword,
  async (req: Request, res: Response) => {
    try {
      console.log("Process request body:", req.body);
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log("Validation errors:", errors.array());
        return res.status(400).json({ errors: errors.array() });
      }

      const { action, name, email, password, token, newPassword } = req.body;

      switch (action) {
        case "register":
          if (!name || !email || !password) {
            return res.status(400).json({ message: "All fields are required for registration" });
          }
          const { user: newUser, token: newToken } = await registerUser(name, email, password);
          return res.status(201).json({
            user: { id: newUser._id, name, email, role: newUser.role },
            token: newToken,
          });

        case "login":
          if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
          }
          const { user, token } = await loginUser(email, password);
          return res.json({
            user: { id: user._id, name: user.name, email, role: user.role },
            token,
          });

        case "forgot-password":
          if (!email) {
            return res.status(400).json({ message: "Email is required" });
          }
          await sendResetLink(email);
          return res.json({ message: "Password reset link sent, please check your inbox" });

        case "reset-password":
          if (!token || !newPassword) {
            return res.status(400).json({ message: "Token and new password are required" });
          }
          await resetPassword(token, newPassword);
          return res.json({ message: "Password reset successfully" });

        default:
          return res.status(400).json({ message: "Invalid action" });
      }
    } catch (error: any) {
      console.error("Process error:", error);
      if (error.message.includes("E11000") || error.message.includes("exists")) {
        return res.status(409).json({ message: "Email already in use" });
      }
      if (error.message.includes("expired")) {
        return res.status(400).json({ message: "Token has expired" });
      }
      if (error.message.includes("invalid")) {
        return res.status(400).json({ message: "Invalid token" });
      }
      return res.status(400).json({ message: "Authentication failed, please try again" });
    }
  },
];

// Giữ nguyên các hàm social login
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