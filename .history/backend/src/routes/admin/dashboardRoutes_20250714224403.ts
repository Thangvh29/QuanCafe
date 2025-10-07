import express from 'express';
import { getSummary } from '../../controllers/';
import { protect } from '../../middlewares/protect';
import { adminOnly } from '../../middlewares/adminOnly';

const router = express.Router();

router.get('/summary', protect, adminOnly, getSummary);

export default router;