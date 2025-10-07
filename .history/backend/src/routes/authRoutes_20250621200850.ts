import { Router } from 'express';
import passport from 'passport';
import {
  register,
  login,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile
} from '../controllers/UserController';
import { protect } from '../middlewares/protect';

const router = Router();

// Register & Login
router.post('/register', register);
router.post('/login', login);

// Forgot & Reset password
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

// Profile
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

// ==== Google OAuth ====
router.get('/google', passport.authenticate('google', {
  scope: ['profile', 'email']
}));

router.get('/google/callback',
  passport.authenticate('google', {
    failureRedirect: `${process.env.CLIENT_URL}/login`,
    session: false
  }),
  (req, res) => {
    // Redirect hoặc gửi token tuỳ ý
    const user = req.user as any;
    const token = require('jsonwebtoken').sign({ id: user._id }, process.env.JWT_SECRET!, { expiresIn: process.env.JWT_EXPIRES_IN });
    res.redirect(`${process.env.CLIENT_URL}/oauth-success?token=${token}`);
  }
);

// ==== Facebook OAuth ====
router.get('/facebook', passport.authenticate('facebook', {
  scope: ['email']
}));

router.get('/facebook/callback',
  passport.authenticate('facebook', {
    failureRedirect: `${process.env.CLIENT_URL}/login`,
    session: false
  }),
  (req, res) => {
    const user = req.user as any;
    const token = require('jsonwebtoken').sign({ id: user._id }, process.env.JWT_SECRET!, { expiresIn: process.env.JWT_EXPIRES_IN });
    res.redirect(`${process.env.CLIENT_URL}/oauth-success?token=${token}`);
  }
);

export default router;
