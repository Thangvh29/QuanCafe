// src/config/env.ts
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/coffeshop',
  jwtSecret: process.env.JWT_SECRET || 'fallback_jwt_secret_key',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  apiUrl: process.env.API_URL || 'http://localhost:5000',
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackUrl: process.env.CALLBACK_URL,
  },
  facebook: {
    appId: process.env.FACEBOOK_APP_ID,
    appSecret: process.env.FACEBOOK_APP_SECRET,
    callbackUrl: process.env.FACEBOOK_CALLBACK_URL,
  },
  email: {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587', 10),
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  defaultAvatar: process.env.DEFAULT_AVATAR || '/uploads/avatars/default-avatar.jpg',
};

// Validation for required variables
const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET', 'API_URL'];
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
  console.log(`   - Google Callback: ${config.google.callbackUrl || 'Không cấu hình'}`);
  console.log(`   - Facebook Callback: ${config.facebook.callbackUrl || 'Không cấu hình'}`);
}