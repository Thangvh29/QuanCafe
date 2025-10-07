import express from 'express';
import {
  getAvailableTables,
  getAvailableTimes,
  createBooking,
  cancelBooking,
  scanTableQr,
  createBookingValidation,
  getAvailableTimesValidation,
  cancelBookingValidation,
  scanTableQrValidation
} from '../../controllers/guest/guestBookingController';

const router = express.Router();

// Lấy danh sách bàn khả dụng
router.get('/tables', getAvailableTables);

// Lấy các khung giờ khả dụng cho một bàn
router.get('/times/:id', getAvailableTimesValidation, getAvailableTimes);

// Tạo booking mới
router.post('/create', createBookingValidation, createBooking);

// Hủy booking
router.put('/cancel/:id', cancelBookingValidation, cancelBooking);

// Quét QR bàn
router.put('/scan/:id', scanTableQrValidation, scanTableQr);

export default router;
