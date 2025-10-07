import express from 'express';
import { addVoucher, updateVoucher, deleteVoucher, getVouchers } from '../../controllers/admin/voucherController';
import { protect } from '../../middlewares/protect';
import { adminOnly } from '../../middlewares/adminOnly';

const router = express.Router();

router.post('/voucher', protect, adminOnly, addVoucher);
router.put('/voucher/:id', protect, adminOnly, updateVoucher);
router.delete('/voucher/:id', protect, adminOnly, deleteVoucher);
router.get('/voucher', protect, adminOnly, getVouchers);

export default router;