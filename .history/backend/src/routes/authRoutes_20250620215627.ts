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
//as RequestHandler[] báo cho TypeScript biết đây là mảng middleware hợp lệ.
router.post("/register", register as RequestHandler[]);
router.post("/login", login as RequestHandler[]);
router.post("/forgot-password", forgotPassword as RequestHandler[]);
router.post("/reset-password", doResetPassword as RequestHandler[]);

router.get("/google", googleAuth);
router.get("/google/callback", googleCallback);

router.get("/facebook", facebookAuth);
router.get("/facebook/callback", facebookCallback);

export default router;
