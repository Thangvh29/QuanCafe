import { Express } from "express";
import{
  register,
  login,
  forgotPassword,
  resetPassword,
  googleAuth,
  googleCallback,
  facebookAuth,
  facebookCallback,
  doResetPassword,
  validateForgotPassword,
}from "../controllers/authController";

const