import { User } from "../models/user";
import { hashPassword, comparePassword } from "../utils/bcrypt";
import { generateToken } from "../utils/jwt";
import { sendOTP } from "./emailService";

export const registerUser = async (
  name: string,
  email: string,
  password: string
) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error("Email đã tồn tại");
  }

  const hashedPassword = await hashPassword(password);
  const user = new User({
    name,
    email,
    password: hashedPassword,
    role: "user",
  });

  // Tạo OTP và gửi email (tùy chọn)
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  await sendOTP(email, otp);
  // Lưu OTP vào DB hoặc Redis với thời hạn (chưa triển khai ở đây)

  await user.save();
  const token = generateToken(user);
  return { user, token };
};

export const loginUser = async (email: string, password: string) => {
  const user = await User.findOne({ email });
  if (!user || !user.password) {
    throw new Error("Email hoặc mật khẩu không đúng");
  }

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    throw new Error("Email hoặc mật khẩu không đúng");
  }

  const token = generateToken(user);
  return { user, token };
};