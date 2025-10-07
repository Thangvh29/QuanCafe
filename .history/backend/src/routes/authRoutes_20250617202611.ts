import { Express } from "express";
import{
  register,
  login,
  forgotPassword,
  resetPassword,
  googleAuth,
  googleCallback,
  facebookAuth,
  
}from "../controllers/authController";