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

const router = express.Router();

// Đăng ký
router.post("/register", register);

// Đăng nhập
router.post("/login", login);

// Quên mật khẩu
router.post("/forgot-password", forgotPassword);

// Đặt lại mật khẩu
router.post("/reset-password", doResetPassword);

// Google OAuth
router.get("/google", googleAuth);
router.get("/google/callback", googleCallback);

// Facebook OAuth
router.get("/facebook", facebookAuth);
router.get("/facebook/callback", facebookCallback);

export default router;
