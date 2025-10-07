import mongoose, { Schema, Types, model } from "mongoose";
import { User } from "../types";
import bcrypt from "bcryptjs";

// Các regex kiểm tra đầu vào
const REGEX = {
  password: /^(?=.*\d).{8,50}$/,
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.com$/,
  name: /^[a-zA-Z0-9\s]*$/,
  phone: /^[0-9]{10,11}$/,
};

// Enum cho role và OAuth provider
const ROLE_ENUM = ["user", "admin", "guest"] as const;
const OAUTH_PROVIDER_ENUM = ["google", "facebook"] as const;

// Hàm kiểm tra required nếu không dùng Google OAuth
function isRequired(this: any): boolean {
  return !this.oauthId;
}

// Định nghĩa schema
const userSchema = new Schema<User>({
  name: {
    type: String,
    required: true,
    maxlength: [50, "Tên không được dài quá 50 ký tự"],
    match: [REGEX.name, "Tên không được chứa ký tự đặc biệt"],
  },
  phone: {
    type: String,
    required: isRequired,
    unique: true,
    match: [REGEX.phone, "Số điện thoại phải có 10-11 chữ số"],
  },
  email: {
    type: String,
    required: isRequired,
    unique: true,
    match: [REGEX.email, "Email phải có định dạng example@domain.com"],
  },
  password: {
    type: String,
    required: isRequired,
    match: [REGEX.password, "Mật khẩu phải có 8-50 ký tự và chứa ít nhất 1 số"],
  },
  role: {
    type: String,
    enum: ROLE_ENUM,
    default: "user",
  },
  oauthProvider: {
    type: String,
    enum: OAUTH_PROVIDER_ENUM,
  },
  oauthId: {
    type: String,
  },
  resetPasswordToken: {
    type: String,
  },
  resetPasswordExpires: {
    type: Date,
  },
  savedVouchers: [
    {
      type: Types.ObjectId,
      ref: "Voucher",
    },
  ],
});

export const UserModel = model<User>("User", userSchema);
