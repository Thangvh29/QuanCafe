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

router.get('/bookings', protect, adminOnly, getBookings);
router.get('/bookings/history', protect, adminOnly, getHistoryBookings);
router.put('/bookings/:id/confirm', protect, adminOnly, confirmBooking);
router.put('/bookings/:id/cancel', protect, adminOnly, cancelBooking);
router.post('/bookings', protect, adminOnly, createBooking);
router.get('/bookings/tables', protect, adminOnly, getAllTables);
router.post('/bookings/tables/', protect, adminOnly, createTable);
router.post('/bookings/tables', protect, adminOnly, createTable);
router.post('/bookings/tables', protect, adminOnly, createTable);
router.put('/:id/update', protect, adminOnly, updateTable);
router.delete('/:id', protect, adminOnly, deleteTable);
export default router;