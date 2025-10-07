import { Request } from "express";

export interface User {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: "user" | "admin" | "staff";
  oauthProvider?: "google" | "facebook";
  oauthId?: string;
  resetPassword
}

export interface AuthRequest extends Request {
  user?: User;
}