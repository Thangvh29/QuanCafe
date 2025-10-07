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
// Google Auth
router.get("/google", googleAuth);
// Google Callback
router.get("/google/callback", googleCallback);
// Facebook Auth
router.get("/facebook", facebookAuth);
// Facebook Callback
router.get("/facebook/callback", facebookCallback);
// Reset Password
router.post("/reset-password", doResetPassword);
\end{code}