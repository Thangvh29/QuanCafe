// coffee-shop-app/backend/src/routes/admin/bookingRoutes.ts
import express from 'express';
import { getBookings, getHistoryBookings, confirmBooking, cancelBooking, createBooking } from '../../controllers/admin/bookingController';

const router = express.Router();

router.get('/bookings', getBookings);
router.get('/bookings/history', getHistoryBookings);
router.put('/bookings/:id/confirm', confirmBooking);
router.put('/bookings/:id/cancel', cancelBooking);
router.post('/bookings', createBooking);

export default router;