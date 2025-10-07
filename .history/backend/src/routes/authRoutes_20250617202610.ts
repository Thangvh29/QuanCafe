import { Express } from "express";
import{
  register,
  login,
  forgotPassword,
  resetPassword,
  googleAuth,
  googleCallback,
  
}from "../controllers/authController";