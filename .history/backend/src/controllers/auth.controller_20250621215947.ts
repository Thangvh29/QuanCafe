import { RequestHandler } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { HydratedDocument } from 'mongoose';
import User, { IUser } from '../models/User';
import { generateToken } from '../utils/generateToken';
import config from '../config';

// Đăng ký tài khoản
export const register: RequestHandler = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin' });
    return;
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(400).json({ message: 'Email đã tồn tại' });
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user: HydratedDocument<IUser> = new User({ name, email, password: hashedPassword });
  await user.save();

  // Solution 1: Type assertion
  const token = generateToken((user._id as string).toString());
  res.status(201).json({ token, role: user.role });
};

// Đăng nhập
export const login: RequestHandler = async (req, res) => {
  const { name, email, password } = req.body;

  if ((!name && !email) || !password) {
    res.status(400).json({ message: 'Vui lòng cung cấp tên hoặc email và mật khẩu' });
    return;
  }

  const user: HydratedDocument<IUser> | null = await User.findOne({
    $or: [{ email }, { name }],
  });

  if (!user || !user.password) {
    res.status(400).json({ message: 'Thông tin đăng nhập không hợp lệ' });
    return;
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    res.status(400).json({ message: 'Thông tin đăng nhập không hợp lệ' });
    return;
  }

  const token = generateToken((user._id as string).toString());
  res.json({ token, role: user.role });
};

// Quên mật khẩu
export const forgotPassword: RequestHandler = async (req, res) => {
  const { email } = req.body;

  const user: HydratedDocument<IUser> | null = await User.findOne({ email });
  if (!user) {
    res.status(404).json({ message: 'Người dùng không tồn tại' });
    return;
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

  const user: HydratedDocument<IUser> | null = await User.findOne({
    passwordResetToken: token,
    passwordResetExpires: { $gt: new Date() },
  });

  if (!user) {
    res.status(400).json({ message: 'Token không hợp lệ hoặc đã hết hạn' });
    return;
  }

  user.password = await bcrypt.hash(password, 10);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  res.json({ message: 'Mật khẩu đã được đặt lại' });
};