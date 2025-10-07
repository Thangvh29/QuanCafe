import { Request, Response } from "express";
import passport from "passport";
import { registerUser, loginUser, sendResetLink, resetPassword } from "../services/authService";
import { generateToken } from "../utils/jwt";
import { User } from "../types";

// Register
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    const { user, token } = await registerUser(name, email, password);
    return res.status(201).json({
      user: { id: user._id, name, email, role: user.role },
      token,
    });
  } catch (error: any) {
    if (error.message.includes("exists")) {
      return res.status(409).json({ message: "Email already in use" });
    }
    return res.status(400).json({ message: "Registration failed, please try again" });
  }
};

// Login
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await loginUser(email, password);
    return res.json({
      user: { id: user._id, name: user.name, email, role: user.role },
      token,
    });
  } catch (error: any) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
};

// Google Callback
export const googleCallback = (req: Request, res: Response) => {
  passport.authenticate("google", { session: false }, (err, user: User | false) => {
    if (err || !user) return res.redirect("/login?error=google_auth_failed");

    const token = generateToken(user);
    const userData = { id: user._id, name: user.name, email: user.email, role: user.role };
    return res.redirect(`/auth/success?token=${token}&user=${encodeURIComponent(JSON.stringify(userData))}`);
  })(req, res);
};

// Facebook Callback
export const facebookCallback = (req: Request, res: Response) => {
  passport.authenticate("facebook", { session: false }, (err, user: User | false) => {
    if (err || !user) return res.redirect("/login?error=facebook_auth_failed");

    const token = generateToken(user);
    const userData = { id: user._id, name: user.name, email: user.email, role: user.role };
    return res.redirect(`/auth/success?token=${token}&user=${encodeURIComponent(JSON.stringify(userData))}`);
  })(req, res);
};

// Forgot Password
export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    await sendResetLink(email);
    return res.json({ message: "Password reset link sent, please check your inbox" });
  } catch (error: any) {
    if (error.message.includes("not found")) {
      return res.status(404).json({ message: "Email not found" });
    }
    return res.status(500).json({ message: "System error, please try again later" });
  }
};

// Reset Password
export const doResetPassword = async (req: Request, res: Response) => {
  try {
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
};
