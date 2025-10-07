import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import cors from "cors";
import winston from "winston";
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

// Cấu hình logger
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

// Rate limiter cho các endpoint nhạy cảm
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 phút
  max: 100, // Giới hạn 100 request mỗi IP
  message: { message: "Quá nhiều yêu cầu, vui lòng thử lại sau 15 phút" },
});

const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 giờ
  max: 5, // Giới hạn 5 yêu cầu gửi email reset mỗi IP
  message: { message: "Quá nhiều yêu cầu đặt lại mật khẩu, vui lòng thử lại sau 1 giờ" },
});

// Áp dụng bảo mật và CORS
router.use(helmet()); // Thêm security headers
router.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS || "http://localhost:3000", // Cấu hình trong .env
    credentials: true,
  })
);

// Middleware ghi log request
router.use((req, res, next) => {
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

// Route bảo vệ (yêu cầu xác thực và vai trò admin)
router.get(
  "/protected",
  [authMiddleware, roleMiddleware(["admin"])],
  (req, res) => {
    res.json({ message: "Đây là route chỉ admin truy cập được" });
  }
);

// Xử lý 404 cho các endpoint không tồn tại
router.use((req, res, next) => {
  logger.warn(`404 - Route not found: ${req.method} ${req.url}`);
  res.status(404).json({ message: "Endpoint không tồn tại" });
});

// Middleware xử lý lỗi chung
router.use((err: any, req: Request, res: Response, next: Function) => {
  logger.error(`${err.message} - ${req.method} ${req.url}`);
  res.status(err.status || 500).json({
    message: err.message || "Lỗi hệ thống, vui lòng thử lại sau",
  });
});

export default router;