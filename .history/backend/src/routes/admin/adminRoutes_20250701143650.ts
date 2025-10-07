import { Router } from 'express';
import { protect } from '../../middlewares/protect'; // Đường dẫn đã sửa
import * as adminController from '../../controllers/admin/adminController';
import { import { protect } from '../../middlewares/protect'; / } from '../../middlewares/adminOnly'; 
const router = Router();

// Routes cho admin (yêu cầu quyền admin)
router.get('/users', protect, adminOnly, adminController.getAllUsers);
router.get('/users/:id', protect, adminOnly, adminController.getUserById);
router.put('/users/:id', protect, adminOnly, adminController.updateUser);
router.delete('/users/:id', protect, adminOnly, adminController.deleteUser);

export default router;