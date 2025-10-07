// routes/user/orderRoutes.ts (ví dụ)
import express from 'express';
import { getMenuItems, getCurrentOrder, addItemToOrder, updateItemQuantity, removeItemFromOrder,
  chooseTableForOrder, getAvailableTables, applyVoucher, confirmOrder, cancelOrder } from '../../controllers/user/orderUserController';
import { authenticateUser } from '../../middleware/auth';

const router = express.Router();

router.get('/menu', authenticateUser, getMenuItems);
router.get('/current', authenticateUser, getCurrentOrder);
router.post('/add-item', authenticateUser, addItemToOrder);
router.put('/update-quantity', authenticateUser, updateItemQuantity);
router.delete('/remove-item/:itemId', authenticateUser, removeItemFromOrder);

router.get('/tables', authenticateUser, getAvailableTables); // /api/user/order/tables
router.post('/choose-table', authenticateUser, chooseTableForOrder); // /api/user/order/choose-table
router.put('/confirm', authenticateUser, confirmOrder);
router.put('/cancel', authenticateUser, cancelOrder);
router.post('/apply-voucher', authenticateUser, applyVoucher);

export default router;
