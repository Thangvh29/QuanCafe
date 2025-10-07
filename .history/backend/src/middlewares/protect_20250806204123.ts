import { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import config from '../config';
import { AuthRequest } from '../types/types';
import User from '../models/User';

export const protect: RequestHandler = asyncHandler(async (req: AuthRequest, res, next) => {
  let token = req.headers.authorization?.split(' ')[1]; // Lấy từ header
  if (!token && req.cookies?.token) {
    token = req.cookies.token; // Lấy từ cookie
  }
  console.log('Protect middleware - token:', token);

  if (!token) {
    console.log('Protect middleware - No token provided');
    res.status(401).json({ message: 'Không có token, quyền truy cập bị từ chối' });
    return;
  }

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET) as { _id: string; role: string };
    console.log('Protect middleware - decoded:', decoded);

    // Kiểm tra người dùng trong cơ sở dữ liệu
    const user = await User.findById(decoded._id).select('-password -passwordResetToken -passwordResetExpires');
    if (!user) {
      console.log('Protect middleware - User not found for ID:', decoded._id);
      res.status(404).json({ message: 'Người dùng không tồn tại' });
      return;
    }

    req.user = { ...decoded, ...user.toObject() }; // Gộp thông tin từ token và DB
    console.log('Protect middleware - user set:', req.user);
    next();
  } catch (error) {
    console.error('Protect middleware - JWT verification error:', error);
    res.status(401).json({ message: 'Token không hợp lệ' });
  }
});