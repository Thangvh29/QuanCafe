import express from "express";
import {
  register,
  login,
  googleAuth,
  googleCallback,
  facebookAuth,
  facebookCallback,
} from "../controllers/authController";
import { authMiddleware } from "../middlewares/authMiddleware";
import { roleMiddleware } from "../middlewares/roleMiddleware";

const router = express.Router();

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