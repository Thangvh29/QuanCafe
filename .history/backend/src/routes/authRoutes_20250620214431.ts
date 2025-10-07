// src/routes/authRoutes.ts
import express from "express";
import {
  register,
  login,
  forgotPassword,
  doResetPassword,
  googleAuth,
  googleCallback,
  facebookAuth,
  facebookCallback,
} from "../controllers/authController";
import { RequestHandler } from "express";
import { config } from "../config/env";

const router = express.Router();

// Basic auth routes (always available)
router.post("/register", register as RequestHandler[]);
router.post("/login", login as RequestHandler[]);
router.post("/forgot-password", forgotPassword as RequestHandler[]);
router.post("/reset-password", doResetPassword as RequestHandler[]);

// OAuth routes (only if configured)
if (config.google.clientId && config.google.clientSecret) {
  router.get("/google", googleAuth);
  router.get("/google/callback", googleCallback);
  console.log("✅ Google OAuth routes enabled");
} else {
  // Provide fallback routes that return error
  router.get("/google", (req, res) => {
    res.status(503).json({ message: "Google OAuth not configured" });
  });
  router.get("/google/callback", (req, res) => {
    res.status(503).json({ message: "Google OAuth not configured" });
  });
  console.log("⚠️  Google OAuth routes disabled (missing configuration)");
}

if (config.facebook.appId && config.facebook.appSecret) {
  router.get("/facebook", facebookAuth);
  router.get("/facebook/callback", facebookCallback);
  console.log("✅ Facebook OAuth routes enabled");
} else {
  // Provide fallback routes that return error
  router.get("/facebook", (req, res) => {
    res.status(503).json({ message: "Facebook OAuth not configured" });
  });
  router.get("/facebook/callback", (req, res) => {
    res.status(503).json({ message: "Facebook OAuth not configured" });
  });
  console.log("⚠️  Facebook OAuth routes disabled (missing configuration)");
}

export default router;