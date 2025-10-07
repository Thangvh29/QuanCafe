
import { Router } from 'express';
import passport from 'passport';
import { login, register, forgotPassword, resetPassword } from '../controllers/auth.controller';
import { generateToken } from '../utils/generateToken';
import config from '../config';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

// OAuth Google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: `${config.CLIENT_URL}/login` }),
  (req, res) => {
    const user = req.user as { _id: string };
    const token = generateToken(user._id);
    res.redirect(`${config.CLIENT_URL}/auth/success?token=${token}`);
  }
);

// OAuth Facebook
router.get('/facebook', passport.authenticate('facebook', { scope: ['email'] }));
router.get('/facebook/callback',
  passport.authenticate('facebook', { failureRedirect: `${config.CLIENT_URL}/login` }),
  (req, res) => {
    const user = req.user as { _id: string };
    const token = generateToken(user._id);
    res.redirect(`${config.CLIENT_URL}/auth/success?token=${token}`);
  }
);

export default router;
