// src/routes/authRoutes.ts - MINIMAL VERSION FOR DEBUGGING
import express from "express";
import {
  register,
  login,
  forgotPassword,
  doResetPassword,
} from "../controllers/authController";
import { RequestHandler } from "express";

const router = express.Router();

// Only basic auth routes for now
router.post("/register", register as RequestHandler[]);
router.post("/login", login as RequestHandler[]);
router.post("/forgot-password", forgotPassword as RequestHandler[]);
router.post("/reset-password", doResetPassword as RequestHandler[]);

// Temporarily disable OAuth routes
router.get("/google", (req, res) => {
  res.status(503).json({ message: "OAuth temporarily disabled" });
});

router.get("/facebook", (req, res) => {
  res.status(503).json({ message: "OAuth temporarily disabled" });
});

export default router;