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
  getActiveOrders ,
} from '../../controllers/user/orderUserController';
const router = express.Router();

// Quét QR để lock bàn
router.put('/table/:id/scan-qr', protect, userOnly, scanTableQrValidation, scanTableQr);
// Get all menu items
router.get('/menu', protect, userOnly, getMenuItems);

// Get current pending order
router.get('/current', protect, userOnly, getCurrentOrder);

// Add item to order
router.post('/add-item', protect, userOnly, addItemValidation, addItemToOrder);

// Update item quantity in order
router.put('/update-quantity', protect, userOnly, updateItemQuantityValidation, updateItemQuantity);

// Remove item from order
router.delete('/remove-item/:itemId', protect, userOnly, removeItemValidation, removeItemFromOrder);

// Choose table for order
router.put('/choose-table', protect, userOnly, chooseTableValidation, chooseTableForOrder);

// Apply voucher to order
router.put('/apply-voucher', protect, userOnly, applyVoucherValidation, applyVoucher);

// Add note to order
router.put('/add-note', protect, userOnly, addNoteValidation, addNoteToOrder);

// Cancel order
router.put('/cancel', protect, userOnly, cancelOrder);

// Confirm order
router.put('/confirm', protect, userOnly, confirmOrder);

// Get order history
router.get('/history', protect, userOnly, orderHistory);

// Change order within 5 minutes
router.put('/change', protect, userOnly, changeOrderValidation, changeOrderWithin5Minutes);

// Get active orders within 5 minutes
router.get('/active', protect, userOnly, getActiveOrders);
export default router;
