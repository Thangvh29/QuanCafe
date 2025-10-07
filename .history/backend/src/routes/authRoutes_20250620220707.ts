// src/routes/authRoutes.ts
import express from 'express';
import {
  register,
  login,
  forgotPassword,
  doResetPassword,
  googleAuth,
  googleCallback,
  facebookAuth,
  facebookCallback,
} from '../controllers/authController';
import { RequestHandler } from 'express';

const router = express.Router();

// Ghi nhật ký để kiểm tra các tuyến
console.log('🔍 Đang đăng ký các tuyến xác thực:');

router.post('/register', register as RequestHandler[]);
console.log('   - POST /api/auth/register');

router.post('/login', login as RequestHandler[]);
console.log('   - POST /api/auth/login');

router.post('/forgot-password', forgotPassword as RequestHandler[]);
console.log('   - POST /api/auth/forgot-password');

router.post('/reset-password', doResetPassword as RequestHandler[]);
console.log('   - POST /api/auth/reset-password');

router.get('/google', googleAuth);
console.log('   - GET /api/auth/google');

router.get('/google/callback', googleCallback);
console.log('   - GET /api/auth/google/callback');

router.get('/facebook', facebookAuth);
console.log('   - GET /api/auth/facebook');

router.get('/facebook/callback', facebookCallback);
console.log('   - GET /api/auth/facebook/callback');

export default router;