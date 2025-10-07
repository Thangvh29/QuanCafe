import { Router } from 'express';
import { login, register, getProfile, updateProfile } from '../controllers/auth.controller';
import { protect } from '../middlewares/protect';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

export default router;