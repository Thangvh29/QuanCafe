
import express from 'express';
import {  getBookings, getHistoryBookings, confirmBooking, cancelBooking, createBooking, createTable, getTables, updateTable, deleteTable} from '../../controllers/admin/bookingController';

const router = express.Router();

router.get('/bookings', getBookings);
router.get('/bookings/history', getHistoryBookings);
router.put('/bookings/:id/confirm', confirmBooking);
router.put('/bookings/:id/cancel', cancelBooking);
router.post('/bookings', createBooking);
router.post('/tables', createTable);
router.get('/tables', getTables);
router.post('/tables', createTable);
router.put('/tables/:id', updateTable);
router.delete('/tables/:id', deleteTable);

export default router;