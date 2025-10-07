import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import session from 'express-session';
import passport from 'passport';
import path from 'path';
import authRoutes from './routes/authRoutes';

import adminRoutes from './routes/admin/adminRoutes';
import personnelRoutes from './routes/admin/personnelRoutes';
import orderRoutes from './routes/admin/orderRoutes';
import bookingRoutes from './routes/admin/bookingRoutes';
import shipRoutes from './routes/admin/shipRoutes';
import voucherRoutes from './routes/admin/voucherRoutes';
import dashboardRoutes from './routes/admin/dashboardRoutes';
import commentRoutes from './routes/admin/commentRoutes';

import userRoutes from './routes/user/userRoutes';
import bookingUserRoutes from './routes/user/bookingUserRoutes';
import commentUserRoutes from './routes/user/commentUserRoutes';
import voucherUserRoutes from './routes/user/voucherUserRoutes';
import orderUserRoutes from './routes/user/orderUserRoutes';
import shipUserRoutes from './routes/user/shipUserRoutes';

import guestRoutes from './routes/guest/guestRoutes';
import guestOrderRoutes from './routes/guest/guestOrderRoutes';
import guestBookingRoutes from './routes/guest/guestBookingRoutes';
import guestShipRoutes from './routes/guest/guestShipRoutes';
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

// Routes admin
app.use('/api/auth', authRoutes);
app.use('/api/guest', guestRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api/admin/personnel', personnelRoutes);
app.use('/api/admin/order', orderRoutes);
app.use('/api/admin/booking', bookingRoutes);
app.use('/api/admin/ship',shipRoutes);
app.use('/api/admin/voucher',voucherRoutes);
app.use('/api/admin/dashboard',dashboardRoutes);
app.use('/api/admin/comment', commentRoutes);

app.use('/api/user/booking',bookingUserRoutes);
app.use('/api/user/comment', commentUserRoutes);
app.use('/api/user/voucher', voucherUserRoutes);
app.use('/api/user/order',orderUserRoutes);
app.use('/api/user/ship',shipUserRoutes);
app.use('/api/user', userRoutes);

app.use('/api/guest/order', guestOrderRoutes);
app.use('/api/guest/bookings', guestBookingRoutes);
app.use('/api/guest/ship', guestShipRoutes);

// MongoDB connection
mongoose
  .connect(config.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB error:', err));

export default app;