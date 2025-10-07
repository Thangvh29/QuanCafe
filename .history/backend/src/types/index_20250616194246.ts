import { Request } from "express";

export interface User {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: "user" | "admin" | "staff";
  oauthProvider?: "google" | "facebook";
  oauthId?: string;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
}

export interface AuthRequest extends Request {
  user?: User;
}