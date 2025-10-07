
voucherUserRoutes.ts
import express from 'express';
import { Router } from 'express';
import { protect } from '../../middlewares/protect';
import { userOnly } from '../../middlewares/userOnly';
import {
  getVouchers,
  getVouchersValidation,
  saveVoucher,
  saveVoucherValidation,
  useVoucher,
  useVoucherValidation,
  getSavedVouchers,
  getSavedVouchersValidation,
} from '../../controllers/user/voucherUserController';

const router = express.Router();

router.get('/', getVouchersValidation, getVouchers);
router.get('/saved-vouchers', protect, userOnly, getSavedVouchersValidation, getSavedVouchers); // Route mới
router.post('/save', protect, userOnly, saveVoucherValidation, saveVoucher);
router.post('/use', protect, userOnly, useVoucherValidation, useVoucher);

export default router;