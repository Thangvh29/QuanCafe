import express from 'express';
import { protect } from '../../middlewares/protect';
import { userOnly } from '../../middlewares/userOnly';
import {
  scanTableQr,
  scanTableQrValidation,
  getAvailableTables,
} from '../../controllers/user/bookingController';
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

/**
 * ==============================
 *   TABLE & QR CODE ROUTES
 * ==============================
 */

// Lấy danh sách bàn
router.get('/tables', protect, userOnly, getAvailableTables);

// Quét QR để lock bàn
router.put('/table/:id/scan-qr', protect, userOnly, scanTableQrValidation, scanTableQr);

/**
 * ==============================
 *   ORDER ROUTES
 * ==============================
 */

// Lấy toàn bộ menu
router.get('/menu', protect, userOnly, getMenuItems);

// Lấy đơn hàng hiện tại (pending)
router.get('/current', protect, userOnly, getCurrentOrder);

// Thêm món vào đơn
router.post('/add-item', protect, userOnly, addItemValidation, addItemToOrder);

// Cập nhật số lượng món
router.put('/update-quantity', protect, userOnly, updateItemQuantityValidation, updateItemQuantity);

// Xóa món khỏi đơn
router.delete('/remove-item/:itemId', protect, userOnly, removeItemValidation, removeItemFromOrder);

// Chọn bàn cho đơn
router.put('/choose-table', protect, userOnly, chooseTableValidation, chooseTableForOrder);

// Áp dụng voucher
router.put('/apply-voucher', protect, userOnly, applyVoucherValidation, applyVoucher);

// Thêm ghi chú cho đơn
router.put('/add-note', protect, userOnly, addNoteValidation, addNoteToOrder);

// Hủy đơn
router.put('/cancel', protect, userOnly, cancelOrder);

// Xác nhận đơn
router.put('/confirm', protect, userOnly, confirmOrder);

// Lịch sử đặt hàng
router.get('/history', protect, userOnly, orderHistory);

// Đổi món trong vòng 5 phút
router.put('/change', protect, userOnly, changeOrderValidation, changeOrderWithin5Minutes);

export default router;
