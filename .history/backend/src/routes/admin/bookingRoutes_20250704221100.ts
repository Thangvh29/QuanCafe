import express from 'express';
import { getBookings, getHistoryBookings, confirmBooking, cancelBooking, createBooking } from '../../controllers/admin/bookingController';

const router = express.Router();

// Lấy danh sách tất cả booking
router.get('/bookings', getBookings);

// Lấy lịch sử booking trong 7 ngày qua
router.get('/bookings/history', getHistoryBookings);

// Duyệt (confirm) một booking
router.put('/bookings/:id/confirm', confirmBooking);

// Hủy (cancel) một booking
router.put('/bookings/:id/cancel', cancelBooking);

// Thêm mới booking (hỗ trợ admin thêm thủ công)
router.post('/bookings', createBooking);

export default router;