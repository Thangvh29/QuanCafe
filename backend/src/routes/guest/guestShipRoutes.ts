import express from 'express';
import {
  createShipOrder,
  getMenuItemsForShip,
  getCurrentShipOrder,
  addItemToShipOrder,
  updateItemQuantityInShipOrder,
  removeItemFromShipOrder,
  updateShippingInfo,
  confirmShipOrder,
  cancelShipOrder,
  createShipValidation,
  addItemValidation,
  updateItemQuantityValidation,
  removeItemValidation,
  updateShippingInfoValidation,
  confirmShipValidation
} from '../../controllers/guest/guestShipController';

const router = express.Router();

// Tạo đơn ship
router.post('/create', createShipValidation, createShipOrder);

// Lấy menu
router.get('/menu', getMenuItemsForShip);

// Lấy đơn ship hiện tại
router.get('/current', getCurrentShipOrder);

// Thêm món
router.post('/add-item', addItemValidation, addItemToShipOrder);

// Cập nhật số lượng món
router.put('/update-quantity', updateItemQuantityValidation, updateItemQuantityInShipOrder);

// Xóa món
router.delete('/remove-item/:itemId', removeItemValidation, removeItemFromShipOrder);

// Cập nhật thông tin ship
router.put('/update-info', updateShippingInfoValidation, updateShippingInfo);

// Xác nhận đơn ship
router.post('/confirm', confirmShipValidation, confirmShipOrder);

// Hủy đơn ship
router.put('/cancel', cancelShipOrder);

export default router;
