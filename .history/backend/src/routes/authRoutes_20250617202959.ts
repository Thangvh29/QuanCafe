import { Express } from "express";
import{
  register,
  login,
  forgotPassword,
  googleAuth,
  googleCallback,
  facebookAuth,
  facebookCallback,
  doResetPassword,
}from "../controllers/authController";

const router = express.Router();
// Register 
router.post("/register", register);
 // Login
router.post("./login",login);
// Forgot Password
router.post("/forgot-password", forgotPassword);
// Google 
router.get("/google", googleAuth);
router.get("/google/callback", googleCallback);
// Facebook 
router.get("/facebook", facebookAuth);
router.get("/facebook/callback", facebookCallback);
// Reset Password
router.post("/reset-password", doResetPassword);

export default router;
