import express from 'express';
import { getAvailableTables, createBooking, getUserBookings, cancelBooking } from '../controllers/bookingController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/tables', getAvailableTables);
router.post('/', protect, createBooking);
router.get('/user', protect, getUserBookings);
router.put('/:id/cancel', protect, cancelBooking);

export default router;