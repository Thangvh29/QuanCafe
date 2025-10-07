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
  
}from "../controllers/authController";

const