import mongoose, { Schema } from "mongoose";
import { User } from "../types";
import bcrypt from "bcryptjs";

// Định nghĩa regex cho mật khẩu: 8-50 ký tự, chứa ít nhất 1 số
const passwordRegex = /^(?=.*\d).{8,50}$/;
// Định nghĩa regex cho email
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.com$/;
// Định nghĩa regex cho tên: chỉ chữ cái, số, khoảng trắng
const nameRegex = /^[a-zA-Z0-9\s]*$/;
// Định nghĩa regex cho số điện thoại: 10-11 chữ số
const phoneRegex = /^[0-9]{10,11}$/;

const userSchema = new Schema<User>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  role: { type: String, enum: ["user", "admin", "guest"], default: "user" },
  oauthProvider: { type: String, enum: ["google", "facebook"] },
  oauthId: { type: String },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
});

export const UserModel = mongoose.model<User>("User", userSchema);