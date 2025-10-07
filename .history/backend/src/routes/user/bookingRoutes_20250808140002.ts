import express from 'express';
import { Router, Request, Response, NextFunction } from 'express';
import { protect } from '../../middlewares/protect';
import { userOnly } from '../../middlewares/userOnly';
import { getAvailableTables, createBooking, getUserBookings, cancelBooking } from '../../controllers/user/bookingController'
import { body, validationResult } from 'express-validator';
import { AuthRequest } from '../../types/types';

const router = express.Router();

router.get('/tables', getAvailableTables);
router.post('/', protect, createBooking);
router.get('/user', protect, getUserBookings);
router.put('/:id/cancel', protect, cancelBooking);

export default router;