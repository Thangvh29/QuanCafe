import express from 'express';
import { getAllPersonnels, getPersonnelById, createPersonnel, updatePersonnel, deletePersonnel, addAttendance, addNote } from '../../controllers/admin/personnelController';
import { adminOnly } from '../../middlewares/adminOnly';
import { protect } from '../../middlewares/protect';

// cspell:ignore đăng nhập quyền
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