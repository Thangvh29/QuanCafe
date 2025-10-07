
import express from 'express';
import {
    getBookings,
    getHistoryBookings,
    confirmBooking,
    cancelBooking,
    createBooking,
    createTable,
    deleteTable,
    updateTable,
    getAllTables, // ⬅️ thêm
  } from '../../controllers/admin/bookingController';
  
  const router = express.Router();
  
  router.get('/bookings', getBookings);
  router.get('/bookings/history', getHistoryBookings);
  router.put('/bookings/:id/confirm', confirmBooking);
  router.put('/bookings/:id/cancel', cancelBooking);
  router.post('/bookings', createBooking);
  
  // 🔧 Thêm dòng này
  router.get('/tables', getAllTables); // ⬅️ FIX lỗi 404 ở frontend
  
  router.post('/tables', createTable);
  router.put('/tables/:id', updateTable);
  router.delete('/tables/:id', deleteTable);
  
  export default router;
  