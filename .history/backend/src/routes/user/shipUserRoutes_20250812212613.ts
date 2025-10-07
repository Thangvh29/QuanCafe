import express from 'express';
import { protect } from '../../middlewares/protect';
import { userOnly } from '../../middlewares/userOnly';
import {
  createShipOrder,
  addItemToShipOrder,
  removeItemFromShipOrder,
  updateShipInfo,
  applyVoucherToShipOrder,
  getShipStatus,
  getShipHistory,
  cancelShipOrder,
  getMenuItemsForShip,
  getCurrentShipOrders, // Thêm import
} from '../../controllers/user/shipUserController';

const router = express.Router();

// 1. Tạo đơn ship
router.post('/', protect, userOnly, createShipOrder);

// 2. Thêm món vào đơn
router.post('/item/add', protect, userOnly, addItemToShipOrder);

// 3. Xóa món khỏi đơn
router.post('/item/remove', protect, userOnly, removeItemFromShipOrder);

// 4. Cập nhật thông tin giao hàng
router.put('/update', protect, userOnly, updateShipInfo);

// 5. Áp dụng voucher
router.post('/apply-voucher', protect, userOnly, applyVoucherToShipOrder);

// 6. Xem trạng thái đơn ship
router.get('/:shipId/status', protect, userOnly, getShipStatus);

// 7. Lịch sử đơn giao
router.get('/history/list', protect, userOnly, getShipHistory);

// 8. Hủy đơn trong 10 phút
router.post('/cancel', protect, userOnly, cancelShipOrder);

// 9. Lấy các món
router.get('/menu', protect, userOnly, getMenuItemsForShip);

// 10. Lấy các đơn hàng hiện tại
router.get('/current', protect, userOnly, getCurrentShipOrders);

export default router;