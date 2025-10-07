import express from 'express';
import { adminOnly } from '../../middlewares/adminOnly';
import { protect } from '../../middlewares/protect';
import { getTodayOrders, getHistoryOrders, getMenu, addMenuItem, updateMenuItem, deleteMenuItem, getOrders, updateOrderStatus, updateOrder,createOrder } from '../../controllers/admin/orderController';
const router = express.Router();

router.get('/orders/today', getTodayOrders);
router.get('/orders/history', getHistoryOrders);
router.get('/orders', getOrders);
router.get('/menu', getMenu);
router.post('/menu', addMenuItem);
router.put('/menu/:id', updateMenuItem);
router.delete('/menu/:id', deleteMenuItem);
router.put('/orders/:id/status', updateOrderStatus);
router.put('/orders/:id', updateOrder);
router.post('/orders', protect, adminOnly, createOrder);

export default router;