import express from 'express';
import { Router } from 'express';
import { protect } from '../../middlewares/protect';
import { userOnly } from '../../middlewares/userOnly';
import {
  getAvailableTables,
  createBooking,
  getUserBookings,
  cancelBooking,
  getAvailableTimes,
} from '../../controllers/user/bookingController';

const router = express.Router();

router.get('/tables', protect, userOnly, getAvailableTables);
router.get('/tables/:id/available-times', protect, userOnly, getAvailableTimes);
router.post('/', protect, userOnly, createBooking);
router.get('/user', protect, userOnly, getUserBookings);
router.put('/:id/cancel', protect, userOnly, cancelBooking);

export default router;