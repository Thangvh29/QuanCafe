import { router,Request, Response, NextFunction, RequestHandler } from "express";
import passport from "passport";
import {
  register,
  login,
  forgotPassword,
  doResetPassword,
  googleCallback,
  facebookCallback
} from "../controllers/authController";
import {
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword
} from "../validators/authValidator";
import { validateRequest } from "../middlewares/validateRequest";

const router = Router();

router.post("/register", validateRegister, validateRequest, register);
router.post("/login", validateLogin, validateRequest, login);
router.post("/forgot-password", validateForgotPassword, validateRequest, forgotPassword);
router.post("/reset-password", validateResetPassword, validateRequest, doResetPassword);

// OAuth
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));
router.get("/google/callback", googleCallback);

router.get("/facebook", passport.authenticate("facebook", { scope: ["email"] }));
router.get("/facebook/callback", facebookCallback);

export default router;
