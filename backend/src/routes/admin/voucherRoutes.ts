import express from 'express';
import { addVoucher, updateVoucher, deleteVoucher, getVouchers,toggleVoucherActive } from '../../controllers/admin/voucherController';
import { protect } from '../../middlewares/protect';
import { adminOnly } from '../../middlewares/adminOnly';

const router = express.Router();

router.post('/', protect, adminOnly, addVoucher);
router.put('/:id', protect, adminOnly, updateVoucher);
router.delete('/:id', protect, adminOnly, deleteVoucher);
router.get('/', protect, adminOnly, getVouchers);
router.put('/:id/toggle', protect, adminOnly, toggleVoucherActive);
export default router;