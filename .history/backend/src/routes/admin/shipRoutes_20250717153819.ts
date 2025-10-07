import express from 'express';
import {
  createShipping,
  getShippings,
  getHistoryShippings,
  assignShipping,
  cancelShipping,
  updateShippingStatus,
  createOrderShip,
} from '../../controllers/admin/ShipController';
import { protect } from '../../middlewares/protect';
import { adminOnly } from '../../middlewares/adminOnly';

const router = express.Router();

router.post('/ship', protect, adminOnly, createShipping);
router.get('/ship', protect, adminOnly, getShippings);
router.get('/ship/today', protect, adminOnly, getShippings);
router.get('/ship/history', protect, adminOnly, getHistoryShippings);
router.put('/ship/:id/assign', protect, adminOnly, assignShipping);
router.put('/ship/:id/cancel', protect, adminOnly, cancelShipping);
router.put('/ship/:id/status', protect, adminOnly, updateShippingStatus);
router.post('/ship/ordership', protect, adminOnly, createOrderShip);

export default router;