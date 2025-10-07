import express from 'express';
import { protect } from '../../middlewares/protect';
import { adminOnly } from '../../middlewares/adminOnly';
import {
  createTable,
  updateTable,
  deleteTable,
  getAllTables,
} from '../../controllers/admin/bookingController';
import { upload } from '../../controllers/admin/bookingController'; // Import upload từ bookingController

const router = express.Router();

router.get('/', protect, adminOnly, getAllTables);
router.post('/', protect, adminOnly, upload.single('image'), createTable); // Thêm upload.single('image')
router.put('/:id', protect, adminOnly, updateTable);
router.delete('/:id', protect, adminOnly, deleteTable);

export default router;