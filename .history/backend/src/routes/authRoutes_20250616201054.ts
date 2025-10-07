import { createRoot } from 'react-dom/client';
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

//cấu hình 
const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({filename:"logs/error.log", level: "error"}),
    new winston.transports.File({filename:"logs/combined.log"}),
  ]
});
//ratelimiter cho các endpoint nhạy cảm
const authlim

router.post("/register", register);
router.post("/login", login);
router.get("/google", googleAuth);
router.get("/google/callback", googleCallback);
router.get("/facebook", facebookAuth);
router.get("/facebook/callback", facebookCallback);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', doResetPassword);

// Route kiểm tra phân quyền (ví dụ)
router.get("/protected", [authMiddleware, roleMiddleware(["admin"])], (req, res) => {
  res.json({ message: "Đây là route chỉ admin truy cập được" });
});

export default router;