// orderRoutes.ts
import { Router } from 'express';
import { protect, adminOnly } from '../middlewares';
import { getTodayOrders, getHistoryOrders, getMenu, addMenuItem, updateMenuItem, deleteMenuItem, getOrders, updateOrderStatus, updateOrder } from './orderController';

const router = Router();

router.use(protect, adminOnly);

router.get('/orders/today', getTodayOrders);
router.get('/orders/history', getHistoryOrders);
router.get('/orders', getOrders);
router.get('/menu', getMenu);
router.post('/menu', addMenuItem);
router.put('/menu/:id', updateMenuItem);
router.delete('/menu/:id', deleteMenuItem);
router.put('/orders/:id', updateOrderStatus);
router.put('/orders/:id', updateOrder);

export default router;