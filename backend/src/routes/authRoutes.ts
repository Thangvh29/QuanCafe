import { Router } from 'express';
import passport from 'passport';
import { login, register, forgotPassword, resetPassword, verifyToken } from '../controllers/auth.controller';
import { generateToken } from '../utils/generateToken';
import config from '../config';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

// ✅ Thêm endpoint verify token
router.get('/verify', verifyToken);

// OAuth Google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: `${config.CLIENT_URL}/login` }),
  async (req, res) => {
    const user = req.user as any;
    const token = generateToken(user._id);
    
    // ✅ Include user data với role trong callback
    const userData = encodeURIComponent(JSON.stringify({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role || 'user',
      oauthProvider: 'google'
    }));
    
    res.redirect(`${config.CLIENT_URL}/auth/callback?token=${token}&user=${userData}`);
  }
);

// OAuth Facebook
router.get('/facebook', passport.authenticate('facebook', { scope: ['email'] }));
router.get('/facebook/callback',
  passport.authenticate('facebook', { failureRedirect: `${config.CLIENT_URL}/login` }),
  async (req, res) => {
    const user = req.user as any;
    const token = generateToken(user._id);
    
    const userData = encodeURIComponent(JSON.stringify({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role || 'user',
      oauthProvider: 'facebook'
    }));
    
    res.redirect(`${config.CLIENT_URL}/auth/callback?token=${token}&user=${userData}`);
  }
);

export default router;