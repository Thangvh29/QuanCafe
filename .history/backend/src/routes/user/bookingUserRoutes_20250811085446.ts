import express from 'express';
import { protect } from '../../middlewares/protect';
import { userOnly } from '../../middlewares/userOnly';
import {
  getAvailableTables,
  createBooking,
  getUserBookings,
  cancelBooking,
  getAvailableTimes,
  getActiveBookings,
  scanTableQr,
  scanTableQrValidation
} from '../../controllers/user/bookingController';

const router = express.Router();

router.get('/tables', protect, userOnly, getAvailableTables);
router.get('/tables/:id/available-times', protect, userOnly, getAvailableTimes);
router.post('/', protect, userOnly, createBooking);
router.get('/user', protect, userOnly, getUserBookings);
router.get('/active', protect, userOnly, getActiveBookings);
router.put('/:id/cancel', protect, userOnly, cancelBooking);
router.put('/table/:id/scan-qr', protect, userOnly, scanTableQrValidation, scanTableQr);

export default router;
