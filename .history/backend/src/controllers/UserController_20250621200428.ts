import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User'; // Đường dẫn model User của bạn
import nodemailer from 'nodemailer';

const JWT_SECRET = process.env.JWT_SECRET as string;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN as string;

// Tạo JWT Token
const signToken = (id: string): string => {
  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
};

// Gửi email với nodemailer
const sendEmail = async (to: string, subject: string, html: string) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'youremail@gmail.com', // hãy thay bằng email thật
      pass: 'your_app_password',   // ứng dụng mật khẩu riêng cho Gmail
    },
  });

  await transporter.sendMail({
    from: 'youremail@gmail.com',
    to,
    subject,
    html,
  });
};

// Register
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'User already exists' });

    const hashed = await bcrypt.hash(password, 12);
    const newUser = await User.create({ name, email, password: hashed });

    const token = signToken(newUser._id.toString());
    res.status(201).json({ user: newUser, token });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err });
  }
};

// Login
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !user.password) return res.status(400).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    const token = signToken(user._id.toString());
    res.status(200).json({ user, token });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err });
  }
};

// Forgot Password
export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'No user with that email' });

    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 phút
    await user.save();

    const resetURL = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
    await sendEmail(email, 'Reset your password', `<p>Click <a href="${resetURL}">here</a> to reset your password</p>`);

    res.json({ message: 'Reset link sent' });
  } catch (err) {
    res.status(500).json({ message: 'Forgot password failed', error: err });
  }
};

// Reset Password
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: new Date() }
    });

    if (!user) return res.status(400).json({ message: 'Token is invalid or expired' });

    user.password = await bcrypt.hash(password, 12);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    const jwtToken = signToken(user._id.toString());
    res.json({ message: 'Password reset successful', token: jwtToken });
  } catch (err) {
    res.status(500).json({ message: 'Reset password failed', error: err });
  }
};

// Get Profile
export const getProfile = async (req: Request & { user?: any }, res: Response) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};

// Update Profile
export const updateProfile = async (req: Request & { user?: any }, res: Response) => {
  const updates = req.body;
  const updated = await User.findByIdAndUpdate(req.user.id, updates, { new: true });
  if (!updated) return res.status(404).json({ message: 'User not found' });
  res.json(updated);
};
