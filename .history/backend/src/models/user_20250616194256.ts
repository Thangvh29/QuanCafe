import mongoose, { Schema } from "mongoose";
import { User } from "../types";

const userSchema = new Schema<User>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  role: { type: String, enum: ["user", "admin", "staff"], default: "user" },
  oauthProvider: { type: String, enum: ["google", "facebook"] },
  oauthId: { type: String },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
});

export const UserModel = mongoose.model<User>("User", userSchema);