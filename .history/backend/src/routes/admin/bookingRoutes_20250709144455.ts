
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
    getAllTables, 
  } from '../../controllers/admin/bookingController';
  import { protect } from '../../middlewares/protect';
  import { adminOnly } from '../../middlewares/adminOnly';
  
  const router = express.Router();
  
  router.get('/bookings', getBookings);
  router.get('/bookings/history', getHistoryBookings);
  router.put('/bookings/:id/confirm', confirmBooking);
  router.put('/bookings/:id/cancel', cancelBooking);
  router.post('/bookings', createBooking);
  
  router.get('/tables', getAllTables);
  router.post('/tables', createTable);
  router.put('/tables/:id', updateTable);
  router.delete('/tables/:id', deleteTable);
  
  export default router;
  