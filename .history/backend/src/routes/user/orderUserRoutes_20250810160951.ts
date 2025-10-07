import express from 'express';
import { protect } from '../../middlewares/protect';
import { userOnly } from '../../middlewares/userOnly';
import { scanTableQr, scanTableQrValidation } from '../../controllers/user/bookingController';
import {
  getMenuItems,
  getCurrentOrder,
  addItemToOrder,
  updateItemQuantity,
  removeItemFromOrder,
  chooseTableForOrder,
  applyVoucher,
  addNoteToOrder,
  cancelOrder,
  confirmOrder,
  orderHistory,
  changeOrderWithin5Minutes,
  addItemValidation,
  updateItemQuantityValidation,
  removeItemValidation,
  chooseTableValidation,
  applyVoucherValidation,
  addNoteValidation,
  changeOrderValidation,
} from '../../controllers/user/orderUserController';
const router = express.Router();

// Quét QR để lock bàn
router.put('/table/:id/scan-qr', protect, userOnly, scanTableQrValidation, scanTableQr);

export default router;
