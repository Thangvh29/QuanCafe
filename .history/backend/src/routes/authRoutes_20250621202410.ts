import { Router } from 'express';
import passport from 'passport';
import {
  login,
  register,
  getProfile,
  updateProfile,
  forgotPassword,
  resetPassword
} from '../controllers/auth.controller';
import { protect } from '../middlewares/protect';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);