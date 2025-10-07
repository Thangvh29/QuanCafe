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
} from '../../controllers/user/voucherUserController';

const router = express.Router();

router.get('/', getVouchersValidation, getVouchers);
router.post('/save', protect, userOnly, saveVoucherValidation, saveVoucher);
router.post('/use', protect, userOnly, useVoucherValidation, useVoucher);

export default router;