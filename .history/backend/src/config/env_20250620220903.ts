// src/config/env.ts
import dotenv from 'dotenv';
import { isUri } from 'valid-url';

// Load environment variables
dotenv.config();

export const config = {
  // Server
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/coffeshop',
  
  // JWT
  jwtSecret: process.env.JWT_SECRET || 'fallback_jwt_secret_key',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  
  // URLs
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  apiUrl: process.env.API_URL || 'http://localhost:5000',
  
  // OAuth - handle undefined values properly
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || undefined,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || undefined,
  },
  facebook: {
    appId: process.env.FACEBOOK_APP_ID || undefined,
    appSecret: process.env.FACEBOOK_APP_SECRET || undefined,
  },
  
  // Email
  email: {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587', 10),
    user: process.env.EMAIL_USER || undefined,
    pass: process.env.EMAIL_PASS || undefined,
  },
  
  // File uploads
  defaultAvatar: process.env.DEFAULT_AVATAR || '/uploads/avatars/default-avatar.jpg',
};

// Xác thực apiUrl
if (typeof isUri !== 'function' || !isUri(config.apiUrl)) {
  console.error(`❌ URL API không hợp lệ: ${config.apiUrl}`);
  process.exit(1);
}

// Validation for required variables
const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`❌ Thiếu biến môi trường bắt buộc: ${envVar}`);
    process.exit(1);
  }
}

// Log configuration (only in development)
if (config.nodeEnv === 'development') {
  console.log('🔧 Cấu hình máy chủ:');
  console.log(`   - Port: ${config.port}`);
  console.log(`   - Môi trường: ${config.nodeEnv}`);
  console.log(`   - URL Client: ${config.clientUrl}`);
  console.log(`   - URL API: ${config.apiUrl}`);
  console.log(`   - Cơ sở dữ liệu: ${config.mongoUri.replace(/\/\/.*@/, '//***:***@')}`);
}