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

const router = express.Router();

// Ghi nhật ký để kiểm tra các tuyến
console.log("🔍 Đang đăng ký các tuyến xác thực:");

router.post("/register", (req, res, next) => {
  console.log("Tuyến: POST /register");
  register(req, res, next);
});

router.post("/login", (req, res, next) => {
  console.log("Tuyến: POST /login");
  login(req, res, next);
});

router.post("/forgot-password", (req, res, next) => {
  console.log("Tuyến: POST /forgot-password");
  forgotPassword(req, res, next);
});

router.post("/reset-password", (req, res, next) => {
  console.log("Tuyến: POST /reset-password");
  doResetPassword(req, res, next);
});

router.get("/google", (req, res, next) => {
  console.log("Tuyến: GET /google");
  googleAuth(req, res, next);
});

router.get("/google/callback", (req, res, next) => {
  console.log("Tuyến: GET /google/callback");
  googleCallback(req, res, next);
});

router.get("/facebook", (req, res, next) => {
  console.log("Tuyến: GET /facebook");
  facebookAuth(req, res, next);
});

router.get("/facebook/callback", (req, res, next) => {
  console.log("Tuyến: GET /facebook/callback");
  facebookCallback(req, res, next);
});

export default router;