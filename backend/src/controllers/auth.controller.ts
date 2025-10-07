import { RequestHandler } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { HydratedDocument } from 'mongoose';
import User, { IUser } from '../models/User';
import { generateToken } from '../utils/generateToken';
import config from '../config';

// Đăng ký tài khoản
export const register: RequestHandler = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin' });
    }

    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({ message: 'Số điện thoại không hợp lệ' });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
      return res.status(400).json({ message: 'Email hoặc số điện thoại đã tồn tại' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user: HydratedDocument<IUser> = new User({ 
      name, 
      email, 
      phone, // Lưu phone
      password: hashedPassword,
      role: 'user'
    });
    await user.save();

    const token = generateToken((user._id as string).toString(), user.role);
    
    res.status(201).json({ 
      token, 
      role: user.role || 'user',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role || 'user'
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Lỗi server khi đăng ký', error: (error as Error).message });
  }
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

  const token = generateToken((user._id as string).toString(), user.role);
  
  // ✅ Trả về đầy đủ thông tin user và role
  res.json({ 
    token, 
    role: user.role || 'user',
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role || 'user'
    }
  });
};

// ✅ Thêm endpoint verify token
export const verifyToken: RequestHandler = async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      res.status(401).json({ message: 'No token provided' });
      return;
    }

    const decoded = jwt.verify(token, config.JWT_SECRET) as any;
    const user = await User.findById(decoded.userId);

    if (!user) {
      res.status(401).json({ message: 'User not found' });
      return;
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || 'user'
      },
      role: user.role || 'user'
    });
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
    return;
  }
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