// src/controllers/UserController.ts
import { Request, Response, NextFunction } from 'express';
import User, { User as UserInterface } from '../models/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import passport from 'passport';

// Cấu hình JWT
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Đăng ký
export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, phone, email, password, address } = req.body;

    // Kiểm tra xem email hoặc phone đã tồn tại chưa
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
      return res.status(400).json({ message: 'Email hoặc số điện thoại đã tồn tại' });
    }

    // Tạo người dùng mới
    const user = new User({
      name,
      phone,
      email,
      password,
      address,
      role: 'user',
    });
    await user.save();

    // Tạo token JWT
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    res.status(201).json({ message: 'Đăng ký thành công', token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    next(error);
  }
};

// Đăng nhập
export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    // Tìm người dùng với email và lấy password
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Email không tồn tại' });
    }

    // Kiểm tra mật khẩu
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Mật khẩu không đúng' });
    }

    // Tạo token JWT
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    res.status(200).json({ message: 'Đăng nhập thành công', token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    next(error);
  }
};

// Quên mật khẩu
export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'Email không tồn tại' });
    }

    // Tạo token reset (giả lập, trong thực tế cần gửi email)
    const resetToken = crypto.randomBytes(20).toString('hex');
    const resetPasswordExpires = Date.now() + 3600000; // 1 giờ

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = resetPasswordExpires;
    await user.save();

    // Giả lập gửi email (thay bằng thư viện như nodemailer trong thực tế)
    console.log(`Gửi email reset đến ${email} với token: ${resetToken}`);

    res.status(200).json({ message: 'Link reset mật khẩu đã được gửi' });
  } catch (error) {
    next(error);
  }
};

// Reset mật khẩu
export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, newPassword } = req.body;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Token không hợp lệ hoặc đã hết hạn' });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.status(200).json({ message: 'Mật khẩu đã được reset thành công' });
  } catch (error) {
    next(error);
  }
};

// Đăng nhập/đăng ký bằng Google
export const googleAuth = passport.authenticate('google', {
  scope: ['profile', 'email'],
});

export const googleCallback = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  passport.authenticate('google', { session: false }, (err, user: UserInterface, info) => {
    if (err) return next(err);
    if (!user) return res.status(401).json({ message: info.message });

    // Tạo token JWT
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    res.status(200).json({ message: 'Đăng nhập bằng Google thành công', token, user: { id: user._id, name: user.name, email: user.email } });
  })(req, res, next);
};

// Đăng nhập/đăng ký bằng Facebook
export const facebookAuth = passport.authenticate('facebook', {
  scope: ['public_profile', 'email'],
});

export const facebookCallback = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  passport.authenticate('facebook', { session: false }, (err, user: UserInterface, info) => {
    if (err) return next(err);
    if (!user) return res.status(401).json({ message: info.message });

    // Tạo token JWT
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    res.status(200).json({ message: 'Đăng nhập bằng Facebook thành công', token, user: { id: user._id, name: user.name, email: user.email } });
  })(req, res, next);
};

// Cần cài đặt crypto để tạo token reset
import * as crypto from 'crypto';