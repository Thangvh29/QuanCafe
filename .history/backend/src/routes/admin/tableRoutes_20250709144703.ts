import express from 'express';
import { protect } from '../../middlewares/protect';
import { adminOnly } from '../../middlewares/adminOnly';
import {
  createTable,
  updateTable,
  deleteTable,
  getAllTables,
} from '../../controllers/admin/bookingController';

const router = express.Router();

router.get('/', protect, adminOnly, getAllTables);
router.post('/', protect, adminOnly, createTable);
router.put('/:id', protect, adminOnly, updateTable);
router.delete('/:id', protect, adminOnly, deleteTable);

export default router;