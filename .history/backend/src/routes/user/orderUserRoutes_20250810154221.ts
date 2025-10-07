import express from 'express';
import { protect } from '../../middlewares/protect';
import { userOnly } from '../../middlewares/userOnly';
import { scanTableQr, scanTableQrValidation } from '../../controllers/user/bookingController';

const router = express.Router();

// Quét QR để lock bàn
router.put('/table/:id/scan-qr', protect, userOnly, scanTableQrValidation, scanTableQr);

export default router;
