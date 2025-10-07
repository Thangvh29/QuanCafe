import { Router } from 'express';
import { protect } from '../middleware/authMiddleware'; // Giả định middleware bảo vệ
import * as adminController from '../controllers/admin/adminController';

const router = Router();

// Routes cho admin (yêu cầu quyền admin)
router.get('/users', protect, adminController.getAllUsers); // Lấy danh sách tất cả người dùng
router.get('/users/:id', protect, adminController.getUserById); // Lấy thông tin chi tiết người dùng
router.put('/users/:id', protect, adminController.updateUser); // Cập nhật thông tin người dùng
router.delete('/users/:id', protect, adminController.deleteUser); // Xóa người dùng

export default router;