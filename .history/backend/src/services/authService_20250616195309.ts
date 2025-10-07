import { UserModel } from "../models/User";
import { hashPassword, comparePassword } from "../utils/bcrypt";
import { generateToken } from "../utils/jwt";
import { sendOTP } from "./emailService";

//đăng ký
export const registerUser = async (
  name: string,
  email: string,
  password: string
) => {
  const existingUser = await UserModel.findOne({ email });
  if (existingUser) {
    throw new Error("Email đã tồn tại");
  }

  const hashedPassword = await hashPassword(password);
  const user = new UserModel({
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

// Đăng nhập
export const loginUser = async (email: string, password: string) => {
  const user = await UserModel.findOne({ email });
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
//gửi link reset
export const sendResetLink = async (email: string) => {
  const user = await UserModel.findOne({ email });
  if (!user) {
    throw new Error("Không tìm thấy người dùng");
  }
  const token = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = token;
  user.resetPasswordExpires = new Date(Date.now() + 15*60*100);//15 phút
  await user.save();

  const resetLink = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
  await sendOTP(email, `Vui lòng nhấp vào liên kết sau để đặt lại mật khẩu: ${resetLink}`);

}

//dặt lại mật khẩu
export const resetPassword = async( token : string, newPassword: string) => {
  const user = await UserModel.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: new Date() } // Kiểm tra xem token còn hiệu lực
  });

  if (!user) {
    throw new Error("Token không hợp lệ hoặc đã hết hạn");
  }
  user.password= await hashPassword(newPassword);
  user.resetPasswordToken = undefined; // Xóa token sau khi đặt lại
  user.resetPasswordExpires = undefined; // Xóa thời gian hết hạn

  await user.save();

}