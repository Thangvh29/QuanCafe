import nodemailer from "nodemailer";
import { config } from "../config/env";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: config.emailUser,
    pass: config.emailPass,
  },
});

export const sendOTP = async (email: string, otp: string) => {
  const mailOptions = {
    from: config.emailUser,
    to: email,
    subject: "Xác minh tài khoản",
    text: `Mã OTP của bạn là: ${otp}. Mã này có hiệu lực trong 5 phút.`,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("OTP email sent successfully to:", email);
  } catch (error: any) {
    console.error("Failed to send OTP email:", error.message);
    throw new Error("Failed to send verification email");
  }
};