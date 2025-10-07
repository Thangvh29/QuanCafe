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
  do
}from "../controllers/authController";

const