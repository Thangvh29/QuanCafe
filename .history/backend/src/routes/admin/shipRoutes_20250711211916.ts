import express from 'express';
import {
  getShippings,
  getHistoryShippings,
  assignShipping,
  cancelShipping,
  updateShippingStatus,
} from '../../controllers/admin/ShipController';
import { protect } from '../../middlewares/protect';
import { adminOnly } from '../../middlewares/adminOnly';

const router = express.Router();

router.get('/shipping', protect, adminOnly, getShippings);
router.get('/shipping/today', protect, adminOnly, getShippings);
router.get('/shipping/history', protect, adminOnly, getHistoryShippings);
router.put('/shipping/:id/assign', protect, adminOnly, assignShipping);
router.put('/shipping/:id/cancel', protect, adminOnly, cancelShipping);
router.put('/shipping/:id/status', protect, adminOnly, updateShippingStatus);

export default router;