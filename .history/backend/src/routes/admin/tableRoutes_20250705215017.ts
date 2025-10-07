import express from 'express';
import {
  createTable,
  updateTable,
  deleteTable,
  getAllTables,
} from '../../controllers/admin/bookingController'; // Hoặc tách controller riêng nếu muốn

const router = express.Router();

router.get('/', getAllTables);              // Lấy danh sách bàn
router.post('/', createTable);              // Thêm bàn
router.put('/:id', updateTable);            // Cập nhật bàn
router.delete('/:id', deleteTable);         // Xóa bàn

export default router;
