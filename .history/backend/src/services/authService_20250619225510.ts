import crypto from "crypto";
import { UserModel } from "../models/User";
import { hashPassword, comparePassword } from "../utils/bcrypt";
import { generateToken } from "../utils/jwt";
import { sendOTP } from "./emailService";

// Register
export const registerUser = async (
  name: string,
  email: string,
  password: string
) => {
  const existingUser = await UserModel.findOne({ email });
  if (existingUser) {
    throw new Error("Email already exists");
  }

  const hashedPassword = await hashPassword(password);
  const user = new UserModel({
    name,
    email,
    password: hashedPassword,
    role: "user",
  });

  // Generate and send OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  try {
    await sendOTP(email, otp);
    // TODO: Save OTP to DB or Redis with expiration
  } catch (emailErr) {
    console.error("OTP sending failed:", emailErr.message);
    throw new Error("Failed to send verification email");
  }

  await user.save();
  const token = generateToken(user);
  return { user, token };
};

// Login
export const loginUser = async (email: string, password: string) => {
  const user = await UserModel.findOne({ email });
  if (!user || !user.password) {
    throw new Error("Invalid email or password");
  }

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    throw new Error("Invalid email or password");
  }

  const token = generateToken(user);
  return { user, token };
};

// Send reset link
export const sendResetLink = async (email: string) => {
  const user = await UserModel.findOne({ email });
  if (!user) {
    throw new Error("User not found");
  }
  const token = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = token;
  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
  await user.save();

  const resetLink = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
  await sendOTP(email, `Please click the following link to reset your password: ${resetLink}`);
};

// Reset password
export const resetPassword = async (token: string, newPassword: string) => {
  const user = await UserModel.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new Error("Invalid or expired token");
  }
  user.password = await hashPassword(newPassword);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;

  await user.save();
};