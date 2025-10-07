import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import cors from "cors";
import winston from "winston";
import { Request, Response, NextFunction } from "express";
import {
  register,
  login,
  googleAuth,
  googleCallback,
  facebookAuth,
  facebookCallback,
  forgotPassword,
  doResetPassword,
} from "../controllers/authController";
import { authMiddleware } from "../middlewares/authMiddleware";
import { roleMiddleware } from "../middlewares/roleMiddleware";

const router = express.Router();

// Logger configuration
const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
    new winston.transports.File({ filename: "logs/combined.log" }),
  ],
});

// Rate limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { message: "Too many requests, please try again after 15 minutes" },
});

const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: { message: "Too many password reset requests, please try again after 1 hour" },
});

// Apply security and CORS
router.use(helmet());
router.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS || "http://localhost:3000",
    credentials: true,
  })
);

// Log requests
router.use((req: Request, res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.url} - IP: ${req.ip}`);
  next();
});

// Routes
router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/google", googleAuth);
router.get("/google/callback", googleCallback);
router.get("/facebook", facebookAuth);
router.get("/facebook/callback", facebookCallback);
router.post("/forgot-password", passwordResetLimiter, forgotPassword);
router.post("/reset-password", doResetPassword);

// Protected route
router.get(
  "/protected",
  [authMiddleware, roleMiddleware(["admin"])],
  (req: Request, res: Response) => {
    res.json({ message: "This is an admin-only route" });
  }
);

// Handle 404
router.use((req: Request, res: Response, next: NextFunction) => {
  logger.warn(`404 - Route not found: ${req.method} ${req.url}`);
  res.status(404).json({ message: "Endpoint not found" });
});

// Error handling middleware
router.use((err: any, req: Request, res: Response, next: NextFunction) => {
  const statusCode = typeof err.status === "number" ? err.status : 500;
  logger.error(`${err.message} - ${req.method} ${req.url}`);
  res.status(statusCode).json({
    message: err.message || "System error, please try again later",
  });
});

export default router;