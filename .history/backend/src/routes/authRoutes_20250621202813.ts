// authRoutes.ts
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
import { generateToken } from '../utils/generateToken';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

// Route cho Google OAuth
router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);
router.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: `${process.env.CLIENT_URL}/login` }),
  (req: any, res: Response) => {
    const token = generateToken(req.user._id.toString());
    res.redirect(`${process.env.CLIENT_URL}/auth/success?token=${token}`);
  }
);

export default router;