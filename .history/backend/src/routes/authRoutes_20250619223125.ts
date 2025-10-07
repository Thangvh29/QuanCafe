import express from "express";
import { processAuth } from "../controllers/authController"; // Tạo mới
import { googleAuth, googleCallback, facebookAuth, facebookCallback } from "../controllers/authController";
import { RequestHandler } from "express";

const router = express.Router();

router.post("/process", processAuth as RequestHandler[]);
router.post("/forgot-password", processAuth as RequestHandler[]); // Gộp forgot password
router.post("/reset-password", processAuth as RequestHandler[]); // Gộp reset password

router.get("/google", googleAuth);
router.get("/google/callback", googleCallback);

router.get("/facebook", facebookAuth);
router.get("/facebook/callback", facebookCallback);

export default router;