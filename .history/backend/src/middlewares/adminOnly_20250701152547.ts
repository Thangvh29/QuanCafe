import { RequestHandler } from 'express';
import { AuthRequest } from '../types/types'; // Giả định từ types.ts

export const adminOnly: RequestHandler = (req: AuthRequest, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Quyền truy cập bị từ chối' });
  }
  next(); // Đảm bảo không trả về giá trị, chỉ gọi next
};