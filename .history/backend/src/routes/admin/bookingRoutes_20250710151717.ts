import express from 'express';
import {
  getBookings,
  getHistoryBookings,
  confirmBooking,
  cancelBooking,
  createBooking,
  createTable,
  updateTable,
  deleteTable,
  getAllTables,
} from '../../controllers/admin/bookingController';
import { protect } from '../../middlewares/protect';
import { adminOnly } from '../../middlewares/adminOnly';

const router = express.Router();

// Routes cho Booking
router.get('/bookings', protect, adminOnly, getBookings);
router.get('/bookings/today', protect, adminOnly, getBookings); // Thêm route cho bookings hôm nay
router.get('/bookings/history', protect, adminOnly, getHistoryBookings);
router.put('/bookings/:id/confirm', protect, adminOnly, confirmBooking);
router.put('/bookings/:id/cancel', protect, adminOnly, cancelBooking);
router.post('/bookings', protect, adminOnly, createBooking);

// Routes cho Table
router.get('/tables', protect, adminOnly, getAllTables);
router.post('/tables', protect, adminOnly, createTable);
router.put('/tables/:id', protect, adminOnly, updateTable);
router.delete('/tables/:id', protect, adminOnly, deleteTable);

export default router;