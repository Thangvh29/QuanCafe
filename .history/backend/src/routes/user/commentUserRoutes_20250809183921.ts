import express from 'express';
import { Router } from 'express';
import { protect } from '../../middlewares/protect';
import { userOnly } from '../../middlewares/userOnly';
import {
  createComment,
  createCommentValidation,
  replyComment,
  replyCommentValidation,
  likeDislikeComment,
  likeDislikeCommentValidation,
  deleteComment,
  deleteCommentValidation,
  rateTable,
  rateTableValidation,
  getCommentsByTable,
  getCommentsByTableValidation,
} from '../../controllers/user/commentController';

const router = express.Router();

router.get('/', getCommentsByTableValidation, getCommentsByTable);
router.post('/', protect, userOnly, createCommentValidation, createComment);
router.post('/rate', protect, userOnly, rateTableValidation, rateTable);
router.post('/reply', protect, userOnly, replyCommentValidation, replyComment);
router.put('/:id/like-dislike', protect, userOnly, likeDislikeCommentValidation, likeDislikeComment);
router.put('/:id/delete', protect, userOnly, deleteCommentValidation, deleteComment);

export default router;