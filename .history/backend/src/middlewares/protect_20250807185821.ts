// middlewares/protect.ts
import { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config';
import User from '../models/User'; // Import User model
import { AuthRequest } from '../types/types';

export const protect: RequestHandler = async (req: AuthRequest, res, next) => {
  let token = req.headers.authorization?.split(' ')[1]; // Lấy từ header
  if (!token && req.cookies?.token) {
    token = req.cookies.token; // Lấy từ cookie
  }
  console.log('Protect middleware - token:', token); // Debug
  if (!token) {
    return res.status(401).json({ message: 'Không có token, quyền truy cập bị từ chối' });
  }

  try {
    const decoded = jwt.verify(token, config.JWT_SECRET) as { userId: string; role: string };
    console.log('Protect middleware - decoded:', decoded); // Debug

    // Kiểm tra route để quyết định có truy vấn database hay không
    const isUserProfileRoute = req.originalUrl.startsWith('/api/user/profile');

    if (isUserProfileRoute) {
      // Đối với các route profile của user, truy vấn database để lấy đối tượng IUser
      const user = await User.findById(decoded.userId).select('-password -passwordResetToken -passwordResetExpires');
      if (!user) {
        console.log('Protect middleware - User not found for ID:', decoded.userId);
        return res.status(401).json({ message: 'Người dùng không tồn tại' });
      }
      req.user = user; // Gán đối tượng người dùng đầy đủ
    } else {
      // Đối với các route khác (bao gồm admin), gán req.user là decoded payload
      req.user = { _id: decoded.userId, role: decoded.role };
    }

    console.log('Protect middleware - req.user:', req.user); // Debug
    next();
  } catch (error) {
    console.error('Protect middleware - error:', error);
    res.status(401).json({ message: 'Token không hợp lệ' });
  }
};