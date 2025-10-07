import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import User from '../models/User';
import { generateToken } from '../utils/generateToken';

export const register = async (req: Request, res: Response) => {
  const { name, email, password, phone, address, avatar } = req.body;

  // Validation
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ tên, email và mật khẩu' });
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ message: 'Email không hợp lệ' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Mật khẩu phải dài ít nhất 6 ký tự' });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) return res.status(400).json({ message: 'Email đã tồn tại' });

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    phone,
    address,
    avatar
  });

  res.status(201).json({ token: generateToken(user._id.toString()) });
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({ message: 'Vui lòng cung cấp email và mật khẩu' });
  }

  const user = await User.findOne({ email });
  if (!user || !user.password) return res.status(400).json({ message: 'Thông tin đăng nhập không hợp lệ' });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ message: 'Thông tin đăng nhập không hợp lệ' });

  res.json({ token: generateToken(user._id.toString()) });
};

export const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: 'User not found' });

  const token = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = token;
  user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);
  await user.save();

  // TODO: send token via email (tạm in ra console)
  console.log(`Reset token (send by email): http://localhost:5173/reset-password/${token}`);
  res.json({ message: 'Password reset token sent' });
};

export const resetPassword = async (req: Request, res: Response) => {
  const { token } = req.params;
  const { password } = req.body;
  const user = await User.findOne({
    passwordResetToken: token,
    passwordResetExpires: { $gt: new Date() }
  });
  if (!user) return res.status(400).json({ message: 'Token is invalid or expired' });

  user.password = await bcrypt.hash(password, 10);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
  res.json({ message: 'Password has been reset' });
};

export const getProfile = async (req: Request, res: Response) => {
  res.json((req as any).user);
};

export const updateProfile = async (req: Request, res: Response) => {
  const user = await User.findById((req as any).user._id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const fields = ['name', 'phone', 'address', 'avatar'];
  fields.forEach(field => {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  });
  await user.save();
  res.json(user);
};