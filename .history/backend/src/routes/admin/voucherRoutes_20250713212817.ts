import express from 'express';
import { addVoucher, updateVoucher, deleteVoucher, getVouchers } from '../../controllers/admin/voucherController';
import { protect } from '../../middlewares/protect';
import { adminOnly } from '../../middlewares/adminOnly';

const router = express.Router();

router.post('/vouchers', protect, adminOnly, addVoucher);
router.put('/vouchers/:id', protect, adminOnly, updateVoucher);
router.delete('/vouchers/:id', protect, adminOnly, deleteVoucher);
router.get('/vouchers', protect, adminOnly, getVouchers);

export default router;