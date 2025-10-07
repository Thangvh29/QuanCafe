import { Request, Response, NextFunction } from "express";
import { body, validationResult } from "express-validator";
import passport from "passport";
import { registerUser, loginUser, sendResetLink, resetPassword } from "../services/authService";
import { generateToken } from "../utils/jwt";
import { User } from "../types";

// Validation rules
const validateRegister = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),
  body("email")
    .isEmail()
    .withMessage("Please enter a valid email address")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/)
    .withMessage("Password must contain at least one letter and one number"),
];

const validateLogin = [
  body("email")
    .isEmail()
    .withMessage("Please enter a valid email address")
    .normalizeEmail(),
  body("password")
    .notEmpty()
    .withMessage("Password is required"),
];

const validateForgotPassword = [
  body("email")
    .isEmail()
    .withMessage("Please enter a valid email address")
    .normalizeEmail(),
];

const validateResetPassword = [
  body("token")
    .notEmpty()
    .withMessage("Reset token is required"),
  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters")
    .matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/)
    .withMessage("New password must contain at least one letter and one number"),
];

// Helper function to handle validation errors
const handleValidationErrors = (req: Request, res: Response): boolean => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log("Validation errors:", errors.array());
    res.status(400).json({ 
      message: "Validation failed",
      errors: errors.array()
    });
    return true;
  }
  return false;
};

// Register endpoint
export const register = [
  ...validateRegister,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log("=== REGISTER REQUEST ===");
      console.log("Request body:", req.body);
      console.log("Request headers:", req.headers);

      // Check validation errors
      if (handleValidationErrors(req, res)) return;

      const { name, email, password } = req.body;
      
      // Additional server-side validation
      if (!name || !email || !password) {
        return res.status(400).json({ 
          message: "All fields are required" 
        });
      }

      console.log("Attempting to register user:", { name, email });
      
      const { user, token } = await registerUser(name, email, password);
      
      console.log("User registered successfully:", { 
        id: user._id, 
        name: user.name, 
        email: user.email 
      });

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
      console.error("=== REGISTER ERROR ===");
      console.error("Error details:", error);
      
      if (error.message.includes("E11000") || error.message.includes("duplicate")) {
        return res.status(409).json({ 
          message: "Email already exists. Please use a different email address." 
        });
      }
      
      if (error.message.includes("User validation failed")) {
        return res.status(400).json({ 
          message: "Invalid user data provided" 
        });
      }

      return res.status(500).json({ 
        message: "Registration failed. Please try again later." 
      });
    }
  },
];

// Login endpoint
export const login = [
  ...validateLogin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log("=== LOGIN REQUEST ===");
      console.log("Request body:", { email: req.body.email, password: "***" });

      // Check validation errors
      if (handleValidationErrors(req, res)) return;

      const { email, password } = req.body;

      console.log("Attempting to login user:", email);
      
      const { user, token } = await loginUser(email, password);
      
      console.log("User logged in successfully:", { 
        id: user._id, 
        email: user.email 
      });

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
      console.error("=== LOGIN ERROR ===");
      console.error("Error details:", error.message);
      
      return res.status(401).json({ 
        message: "Invalid email or password" 
      });
    }
  },
];

// Google OAuth
export const googleAuth = passport.authenticate("google", { 
  scope: ["profile", "email"] 
});

export const googleCallback = (req: Request, res: Response, next: NextFunction) => {
  passport.authenticate("google", { session: false }, (err: Error | null, user: User | false) => {
    console.log("=== GOOGLE CALLBACK ===");
    console.log("Error:", err);
    console.log("User:", user ? { id: user._id, email: user.email } : null);

    if (err) {
      console.error("Google auth error:", err);
      return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/login?error=google_auth_failed`);
    }
    
    if (!user) {
      console.error("No user returned from Google auth");
      return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/login?error=google_auth_failed`);
    }

    try {
      const token = generateToken(user);
      const userInfo = {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      };

      return res.redirect(
        `${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/success?token=${token}&user=${encodeURIComponent(JSON.stringify(userInfo))}`
      );
    } catch (error) {
      console.error("Token generation error:", error);
      return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/login?error=token_generation_failed`);
    }
  })(req, res, next);
};

// Facebook OAuth
export const facebookAuth = passport.authenticate("facebook", { 
  scope: ["email"] 
});

export const facebookCallback = (req: Request, res: Response, next: NextFunction) => {
  passport.authenticate("facebook", { session: false }, (err: Error | null, user: User | false) => {
    console.log("=== FACEBOOK CALLBACK ===");
    console.log("Error:", err);
    console.log("User:", user ? { id: user._id, email: user.email } : null);

    if (err) {
      console.error("Facebook auth error:", err);
      return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/login?error=facebook_auth_failed`);
    }
    
    if (!user) {
      console.error("No user returned from Facebook auth");
      return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/login?error=facebook_auth_failed`);
    }

    try {
      const token = generateToken(user);
      const userInfo = {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      };

      return res.redirect(
        `${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/success?token=${token}&user=${encodeURIComponent(JSON.stringify(userInfo))}`
      );
    } catch (error) {
      console.error("Token generation error:", error);
      return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:3000'}/login?error=token_generation_failed`);
    }
  })(req, res, next);
};

// Forgot password
export const forgotPassword = [
  ...validateForgotPassword,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log("=== FORGOT PASSWORD REQUEST ===");
      console.log("Email:", req.body.email);

      // Check validation errors
      if (handleValidationErrors(req, res)) return;

      const { email } = req.body;
      await sendResetLink(email);
      
      console.log("Password reset link sent to:", email);
      
      return res.json({ 
        message: "If an account with that email exists, a password reset link has been sent." 
      });
    } catch (error: any) {
      console.error("=== FORGOT PASSWORD ERROR ===");
      console.error("Error details:", error.message);
      
      // Don't reveal if email exists or not for security
      return res.json({ 
        message: "If an account with that email exists, a password reset link has been sent." 
      });
    }
  },
];

// Reset password
export const doResetPassword = [
  ...validateResetPassword,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log("=== RESET PASSWORD REQUEST ===");

      // Check validation errors
      if (handleValidationErrors(req, res)) return;

      const { token, newPassword } = req.body;
      await resetPassword(token, newPassword);
      
      console.log("Password reset successful for token:", token.substring(0, 10) + "...");
      
      return res.json({ 
        message: "Password has been reset successfully. You can now login with your new password." 
      });
    } catch (error: any) {
      console.error("=== RESET PASSWORD ERROR ===");
      console.error("Error details:", error.message);
      
      if (error.message.includes("expired")) {
        return res.status(400).json({ 
          message: "Password reset link has expired. Please request a new one." 
        });
      }
      
      if (error.message.includes("invalid")) {
        return res.status(400).json({ 
          message: "Invalid or expired reset link. Please request a new one." 
        });
      }
      
      return res.status(500).json({ 
        message: "Password reset failed. Please try again." 
      });
    }
  },
];