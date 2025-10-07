import express from 'express';
import {
  getMenuItems,
  getCurrentOrder,
  addItemToOrder,
  updateItemQuantity,
  removeItemFromOrder,
  getAvailableTables,
  chooseTableForOrder,
  applyVoucher,
  cancelOrder,
  confirmOrder
} from '../../controllers/user/orderUserController';

const router = express.Router();

router.get('/order/menu', getMenuItems);
router.get('/order/current', getCurrentOrder);
router.post('/order/add-item', addItemToOrder);
router.put('/order/update-quantity', updateItemQuantity);
router.delete('/order/remove-item/:itemId', removeItemFromOrder);

router.get('/booking/tables', getAvailableTables); // giữ endpoint cũ frontend đang gọi
router.post('/order/choose-table', chooseTableForOrder); // mới: chọn bàn cho order

router.post('/order/apply-voucher', applyVoucher);
router.put('/order/cancel', cancelOrder);
router.put('/order/confirm', confirmOrder);

export default router;
