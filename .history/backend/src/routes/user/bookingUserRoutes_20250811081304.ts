import express from 'express';
const router = express.Router();
import { protect } from '../../middlewares/protect';
import { userOnly } from '../../middlewares/userOnly';
import {
  getAllTables, // Thay getAvailableTables
  createBooking,
  getUserBookings,
  cancelBooking,
  getAvailableTimes,
  getActiveBookings,
  scanTableQr,
  scanTableQrValidation,
} from '../../controllers/user/bookingController';

router.get('/tables', protect, userOnly, getAllTables); // Cập nhật route
router.get('/tables/:id/available-times', protect, userOnly, getAvailableTimes);
router.post('/', protect, userOnly, createBooking);
router.get('/user', protect, userOnly, getUserBookings);
router.get('/active', protect, userOnly, getActiveBookings);
router.put('/:id/cancel', protect, userOnly, cancelBooking);
router.put('/table/:id/scan-qr', protect, userOnly, scanTableQrValidation, scanTableQr);

export default router;