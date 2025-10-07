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
import { hasGoogleCredentials, hasFacebookCredentials } from "../config/oauth";

const router = express.Router();

// Basic auth routes (always available)
router.post("/register", register as RequestHandler[]);
router.post("/login", login as RequestHandler[]);
router.post("/forgot-password", forgotPassword as RequestHandler[]);
router.post("/reset-password", doResetPassword as RequestHandler[]);

// OAuth routes - only add if credentials are configured
if (hasGoogleCredentials) {
  router.get("/google", googleAuth);
  router.get("/google/callback", googleCallback);
} else {
  // Provide error responses for unconfigured OAuth
  router.get("/google", (req, res) => {
    res.status(503).json({ 
      message: "Google OAuth is not configured. Please use email/password login." 
    });
  });
  router.get("/google/callback", (req, res) => {
    res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/login?error=oauth_not_configured`);
  });
}

if (hasFacebookCredentials) {
  router.get("/facebook", facebookAuth);
  router.get("/facebook/callback", facebookCallback);
} else {
  // Provide error responses for unconfigured OAuth
  router.get("/facebook", (req, res) => {
    res.status(503).json({ 
      message: "Facebook OAuth is not configured. Please use email/password login." 
    });
  });
  router.get("/facebook/callback", (req, res) => {
    res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/login?error=oauth_not_configured`);
  });
}

export default router;