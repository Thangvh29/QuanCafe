import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import session from 'express-session';
import passport from 'passport';
import path from 'path';
import authRoutes from './routes/authRoutes';
import guestRoutes from './routes/guest/guestRoutes';
import userRoutes from './routes/user/userRoutes';
import adminRoutes from './routes/admin/adminRoutes';
import personnelRoutes from './routes/admin/personnelRoutes';
import orderRoutes from './routes/admin/orderRoutes';
import bookingRoutes from './routes/admin/bookingRoutes';
import shipRoutes from './routes/admin/shipRoutes';
import voucherRoutes from './routes/admin/voucherRoutes';
import dashboardRoutes from './routes/admin/dashboardRoutes';
import commentRoutes from './routes/admin/commentRoutes';

import config from './config';

import './passport';

const app = express();

// Serve static files - sử dụng path.join cho đường dẫn chính xác
const uploadsPath = path.join(__dirname, 'uploads');
console.log('Uploads path:', uploadsPath);
app.use('/uploads', express.static(uploadsPath));

// CORS configuration
app.use(cors({ 
  origin: config.CLIENT_URL, 
  credentials: true 
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Session configuration
app.use(
  session({
    secret: config.JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: config.NODE_ENV === 'production' },
  })
);

app.use(passport.initialize());
app.use(passport.session());

// Debug middleware - log all requests
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/guest', guestRoutes);
app.use('/api/user', userRoutes); // This should mount your user routes
app.use('/api/admin', adminRoutes);
app.use('/api/admin/personnel', personnelRoutes);
app.use('/api/admin/order', orderRoutes);
app.use('/api/admin/booking', bookingRoutes);
app.use('/api/admin/ship', shipRoutes);
app.use('/api/admin/voucher', voucherRoutes);
app.use('/api/admin/dashboard', dashboardRoutes);
app.use('/api/admin/comment', commentRoutes);

// Debug route to check if server is running
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// List all routes for debugging
app.get('/api/routes', (req, res) => {
  const routes: any[] = [];
  
  function extractRoutes(stack: any[], basePath = '') {
    stack.forEach((layer) => {
      if (layer.route) {
        const methods = Object.keys(layer.route.methods);
        routes.push({
          path: basePath + layer.route.path,
          methods: methods,
        });
      } else if (layer.name === 'router') {
        const routerBasePath = layer.regexp.source
          .replace('\\', '')
          .replace('/?(?=.*)', '')
          .replace(/\$.*/, '');
        extractRoutes(layer.handle.stack, basePath + routerBasePath);
      }
    });
  }
  
  extractRoutes(app._router.stack);
  res.json({ routes });
});

// 404 handler
app.use((req, res) => {
  console.log(`404 - Route not found: ${req.method} ${req.path}`);
  res.status(404).json({ 
    message: 'Route not found',
    path: req.path,
    method: req.method 
  });
});

// MongoDB connection
mongoose
  .connect(config.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB error:', err));

export default app;