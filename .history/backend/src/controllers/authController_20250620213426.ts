import { Request, Response } from "express";
import { body, validationResult } from "express-validator";
import passport from "passport";
import { registerUser, loginUser, sendResetLink, resetPassword } from "../services/authService";
import { generateToken } from "../utils/jwt";
import { User } from "../types";

// Validation middleware - điều chỉnh để phù hợp với frontend
const validateRegister = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty")
    .isLength({ max: 50 })
    .withMessage("Name cannot exceed 50 characters"),
  body("email")
    .isEmail()
    .withMessage("Invalid email format")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/(?=.*[A-Za-z])(?=.*\d)/)
    .withMessage("Password must contain at least one letter and one number"),
];

const validateLogin = [
  body("email")
    .isEmail()
    .withMessage("Invalid email format")
    .normalizeEmail(),
  body("password")
    .notEmpty()
    .withMessage("Password cannot be empty"),
];

const validateForgotPassword = [
  body("email")
    .isEmail()
    .withMessage("Invalid email format")
    .normalizeEmail(),
];

const validateResetPassword = [
  body("token")
    .notEmpty()
    .withMessage("Token cannot be empty"),
  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters")
    .matches(/(?=.*[A-Za-z])(?=.*\d)/)
    .withMessage("New password must contain at least one letter and one number"),
];

// Register
export const register = [
  ...validateRegister,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          errors: errors.array(),
          message: "Validation failed"
        });
      }

      const { name, email, password } = req.body;
      
      // Thêm log để debug
      console.log("Registration attempt:", { name, email, passwordLength: password?.length });
      
      const { user, token } = await registerUser(name, email, password);
      
      return res.status(201).json({
        message: "Registration successful",
        user: { 
          id: user._id, 
          name: user.name, 
          email: user.email, 
          role: user.role 
        },
        token,
      });
    } catch (error: any) {
      console.error("Registration error:", error);
      
      if (error.message.includes("exists") || error.message.includes("duplicate")) {
        return res.status(409).json({ message: "Email already in use" });
      }
      
      if (error.name === "ValidationError") {
        const validationErrors = Object.values(error.errors).map((err: any) => ({
          field: err.path,
          message: err.message
        }));
        return res.status(400).json({ 
          message: "Validation failed",
          errors: validationErrors
        });
      }
      
      return res.status(500).json({ message: "Registration failed, please try again" });
    }
  },
];

// Login
export const login = [
  ...validateLogin,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          errors: errors.array(),
          message: "Validation failed"
        });
      }

      const { email, password } = req.body;
      
      // Thêm log để debug
      console.log("Login attempt:", { email });
      
      const { user, token } = await loginUser(email, password);
      
      return res.json({
        message: "Login successful",
        user: { 
          id: user._id, 
          name: user.name, 
          email: user.email, 
          role: user.role 
        },
        token,
      });
    } catch (error: any) {
      console.error("Login error:", error);
      return res.status(401).json({ message: "Invalid email or password" });
    }
  },
];

// Google Auth
export const googleAuth = passport.authenticate("google", { scope: ["profile", "email"] });

export const googleCallback = async (req: Request, res: Response) => {
  passport.authenticate("google", { session: false }, (err: Error | null, user: User | false) => {
    if (err || !user) {
      console.error("Google auth error:", err);
      return res.redirect("/login?error=google_auth_failed");
    }
    
    try {
      const token = generateToken(user);
      return res.redirect(`/auth/success?token=${token}&user=${encodeURIComponent(JSON.stringify({ 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        role: user.role 
      }))}`);
    } catch (error) {
      console.error("Token generation error:", error);
      return res.redirect("/login?error=token_generation_failed");
    }
  })(req, res);
};

// Facebook Auth
export const facebookAuth = passport.authenticate("facebook", { scope: ["email"] });

export const facebookCallback = async (req: Request, res: Response) => {
  passport.authenticate("facebook", { session: false }, (err: Error | null, user: User | false) => {
    if (err || !user) {
      console.error("Facebook auth error:", err);
      return res.redirect("/login?error=facebook_auth_failed");
    }
    
    try {
      const token = generateToken(user);
      return res.redirect(`/auth/success?token=${token}&user=${encodeURIComponent(JSON.stringify({ 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        role: user.role 
      }))}`);
    } catch (error) {
      console.error("Token generation error:", error);
      return res.redirect("/login?error=token_generation_failed");
    }
  })(req, res);
};

// Forgot Password
export const forgotPassword = [
  ...validateForgotPassword,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          errors: errors.array(),
          message: "Validation failed"
        });
      }

      const { email } = req.body;
      
      console.log("Forgot password request:", { email });
      
      await sendResetLink(email);
      return res.json({ message: "Password reset link sent, please check your inbox" });
    } catch (error: any) {
      console.error("Forgot password error:", error);
      
      if (error.message.includes("not found")) {
        return res.status(404).json({ message: "Email not found" });
      }
      return res.status(500).json({ message: "System error, please try again later" });
    }
  },
];

// Reset Password
export const doResetPassword = [
  ...validateResetPassword,
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          errors: errors.array(),
          message: "Validation failed"
        });
      }

      const { token, newPassword } = req.body;
      
      console.log("Reset password request:", { token: token?.substring(0, 10) + "..." });
      
      await resetPassword(token, newPassword);
      return res.json({ message: "Password reset successfully" });
    } catch (error: any) {
      console.error("Reset password error:", error);
      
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