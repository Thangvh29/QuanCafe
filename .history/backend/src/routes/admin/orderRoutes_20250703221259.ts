import express from 'express';
import { adminOnly } from '../../middlewares/adminOnly';
import { protect } from '../../middlewares/protect';
import { getMenu, addMenuItem, updateMenuItem, deleteMenuItem, getOrders, updateOrderStatus, updateOrder } from '../../controllers/admin/orderController';

const router = express.Router();

router.use(protect, adminOnly); 
router.get('/menu', getMenu);
router.post('/menu', addMenuItem); // Xử lý upload ảnh
router.put('/menu/:id', updateMenuItem);
router.delete('/menu/:id', deleteMenuItem);
router.get('/orders', getOrders);
router.put('/orders/:id', updateOrderStatus);
router.put('/orders/:id/edit', updateOrder); // Route riêng cho chỉnh sửa đơn hàng

export default router;