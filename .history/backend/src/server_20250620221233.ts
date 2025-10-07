// src/server.ts
import app from './app';
import { connectDB } from './config/db';
import { config } from './config/env';

const startServer = async () => {
  try {
    // Connect to database
    await connectDB();
    console.log('✅ Database connected successfully');
    
    // Start server
    app.listen(config.port, () => {
      console.log(`🚀 Server running on port ${config.port}`);
      console.log(`🌐 API URL: ${config.apiUrl}`);
      console.log(`🖥️ Client URL: ${config.clientUrl}`);
      console.log(`📝 Environment: ${config.nodeEnv}`);
      
      if (config.nodeEnv === 'development') {
        console.log('\n📋 Available Routes:');
        console.log('   - GET  / (Health check)');
        console.log('   - POST /api/auth/register');
        console.log('   - POST /api/auth/login');
        console.log('   - POST /api/auth/forgot-password');
        console.log('   - POST /api/auth/reset-password');
        console.log('   - GET  /api/auth/google');
        console.log('   - GET  /api/auth/facebook');
      }
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received, shutting down gracefully');
  process.exit(0);
});

startServer();