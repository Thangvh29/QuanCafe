import { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config';
import { AuthRequest } from '../types/types';

export const protect: RequestHandler = (req: AuthRequest, res, next) => {
  let token = req.headers.authorization?.split(' ')[1]; // Lấy từ header
  if (!token && req.cookies?.token) {
    token = req.cookies.token; // Lấy từ cookie
  }
  console.log('Protect middleware - token:', token); // Debug
  if (!token) {
    return res.status(401).json({ message: 'Không có token, quyền truy cập bị từ chối' });
  }
  try {
    const decoded = jwt.verify(token, config.JWT_SECRET) as any;
    console.log('Protect middleware - decoded:', decoded); // Debug
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Protect middleware - error:', error);
    res.status(401).json({ message: 'Token không hợp lệ' });
  }
};