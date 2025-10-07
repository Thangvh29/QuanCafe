```typescript
import express from 'express';
import { Router, Request, Response, NextFunction } from 'express';
import { protect } from '../../middlewares/protect';
import { userOnly } from '../../middlewares/userOnly';
import { getAvailableTables, createBooking, getUserBookings, cancelBooking } from '../../controllers/user/bookingController';
import { AuthRequest } from '../../types/types';

const router = express.Router();

router.get('/tables', getAvailableTables);
router.post('/', protect, userOnly, createBooking);
router.get('/user', protect, userOnly, getUserBookings);
router.put('/:id/cancel', protect, userOnly, cancelBooking);

export default router;
```