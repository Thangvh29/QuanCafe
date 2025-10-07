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
  validateForgotPassword,
}from "../controllers/authController";

const