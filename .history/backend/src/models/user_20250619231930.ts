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
  name: { 
    type: String, 
    required: true,
    maxlength: [50, "Tên không được dài quá 50 ký tự"],
    match: [nameRegex, "Tên không được chứa ký tự đặc biệt"],
  },
  phone: {
    type: String,
    required: function () {
      return !this.googleId; // Chỉ bắt buộc nếu không có googleId
    },
    unique: true, // Số điện thoại là duy nhất
    match: [phoneRegex, "Số điện thoại phải có 10-11 chữ số"],
  },
  email: {
    type: String,
    required: function () {
      return !this.googleId; // Chỉ bắt buộc nếu không có googleId
    },
    unique: true,
    match: [emailRegex, "Email phải có định dạng example@domain.com"],
  },
  password: {
    type: String,
    required: function () {
      return !this.googleId;
    },
    match: [
      passwordRegex,
      "Mật khẩu phải có 8-50 ký tự và chứa ít nhất 1 số",
    ],
  },
  role: { type: String, enum: ["user", "admin", "guest"], default: "user" },
  oauthProvider: { type: String, enum: ["google", "facebook"] },
  oauthId: { type: String },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
  savedVouchers: [{ type: mongoose.Schema.Types.ObjectId, ref: "Voucher" }],
});

export const UserModel = mongoose.model<User>("User", userSchema);