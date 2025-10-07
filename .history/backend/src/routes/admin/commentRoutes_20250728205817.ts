import express from 'express';
import { adminOnly } from '../../middlewares/adminOnly';
import { protect } from '../../middlewares/protect';
import { getTodayComments, getHistoryComments, deleteComment, createComment } from '../../controllers/admin/commentController';

const router = express.Router();

router.post('/comments', protect, createComment);
router.get('/comments/today', protect, adminOnly, getTodayComments);
router.get('/comments/history', protect, adminOnly, getHistoryComments);
router.delete('/comments/:id', protect, adminOnly, deleteComment);

export default router;