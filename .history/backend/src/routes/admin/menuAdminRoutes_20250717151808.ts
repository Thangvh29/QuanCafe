import express from 'express';
import { getMenuItems } from '../../controllers/admin/menuAdminController';
import { protect } from '../../middlewares/protect';
import { adminOnly } from '../../middlewares/adminOnly';

const router = express.Router();

router.get('/menu', protect, adminOnly, getMenuItems);

export default router;