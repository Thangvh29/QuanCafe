import { RequestHandler } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import User, { IUser } from '../models/User';
import { generateToken } from '../utils/generateToken';
import config from '../config';

// Đăng ký tài khoản
export const register: RequestHandler = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin' });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: 'Email đã tồn tại' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = new User({ name, email, password: hashedPassword });

  await user.save();

  const token = generateToken(user._id.toString());
  res.status(201).json({ token, role: user.role });
};

// Đăng nhập
export const login: RequestHandler = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Vui lòng cung cấp email và mật khẩu' });
  }

  const user = await User.findOne({ email }) as IUser | null;

  if (!user || !user.password) {
    return res.status(400).json({ message: 'Thông tin đăng nhập không hợp lệ' });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(400).json({ message: 'Thông tin đăng nhập không hợp lệ' });
  }

  const token = generateToken(user._id.toString());
  res.json({ token, role: user.role });
};

// Gửi email đặt lại mật khẩu
export const forgotPassword: RequestHandler = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email }) as IUser | null;

  if (!user) {
    return res.status(404).json({ message: 'Người dùng không tồn tại' });
  }

  const token = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = token;
  user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 phút

  await user.save();

  console.log(`Liên kết đặt lại: ${config.CLIENT_URL}/reset-password/${token}`);
  res.json({ message: 'Đã gửi liên kết đặt lại mật khẩu' });
};

// Đặt lại mật khẩu
export const resetPassword: RequestHandler = async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  const user = await User.findOne({
    passwordResetToken: token,
    passwordResetExpires: { $gt: new Date() },
  }) as IUser | null;

  if (!user) {
    return res.status(400).json({ message: 'Token không hợp lệ hoặc đã hết hạn' });
  }

  user.password = await bcrypt.hash(password, 10);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;

  await user.save();

  res.json({ message: 'Mật khẩu đã được đặt lại' });
};
