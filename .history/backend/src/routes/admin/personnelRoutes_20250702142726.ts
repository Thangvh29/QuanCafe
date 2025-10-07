import { protect } from './../../../../.history/backend/src/middlewares/adminOnly_20250701152543';
import express from 'express';
import { getAllPersonnels, getPersonnelById, createPersonnel, updatePersonnel, deletePersonnel, addAttendance, addNote } from '../../controllers/admin/personnelController';
import { adminOnly } from '../../middlewares/adminOnly';
import { protect } from '../../middlewares/adminOnly';

const router = express.Router();

router.use(protect, adminOnly); // Yêu cầu đăng nhập và quyền admin
router.get('/', getAllPersonnels);
router.get('/:id', getPersonnelById);
router.post('/', createPersonnel);
router.put('/:id', updatePersonnel);
router.delete('/:id', deletePersonnel);
router.post('/:id/attendance', addAttendance);
router.post('/:id/notes', addNote);

export default router;