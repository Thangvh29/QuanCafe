import express from 'express';
import {
  createShipping,
  getShippings,
  getHistoryShippings,
  assignShipping,
  cancelShipping,
  updateShippingStatus,
} from '../../controllers/admin/ShipController';
import { protect } from '../../middlewares/protect';
import { adminOnly } from '../../middlewares/adminOnly';

const router = express.Router();

router.post('/create', protect, adminOnly, createShipping);
router.get('/', protect, adminOnly, getShippings);
router.get('/today', protect, adminOnly, getShippings);
router.get('/history', protect, adminOnly, getHistoryShippings);
router.put('/:id/assign', protect, adminOnly, assignShipping);
router.put('/:id/cancel', protect, adminOnly, cancelShipping);
router.put('/:id/status', protect, adminOnly, updateShippingStatus);

export default router;