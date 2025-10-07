import mongoose, { Schema } from "mongoose";
import { User } from "../types";

const userSchema = new Schema<User>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  resetPassword: { type: String },
  resetPasswordExpires: { type: Date },
  role: { type: String, enum: ["user", "admin", "staff"], default: "user" },
  oauthProvider: { type: String, enum: ["google", "facebook"] },
  oauthId: { type: String },
});

export const UserModel = mongoose.model<User>("User", userSchema);