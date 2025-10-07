import { Request } from "express";

export interface User {
  _id?: string;
  name: string;
  phone?: string; // 👈 THÊM dòng này
  email?: string;
  password?: string;
  role?: "user" | "admin" | "guest";
  oauthProvider?: "google" | "facebook";
  oauthId?: string;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  savedVouchers?: string[]; // hoặc `Types.ObjectId[]`
}


export interface AuthRequest extends Request {
  user?: User;
}