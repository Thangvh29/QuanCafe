import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Booking from '../../models/Booking';
import Table from '../../models/Table';
import mongoose from 'mongoose';

interface AuthRequest extends Request {
    user?: any; // Từ middleware protect
    body: {
      tableId?: string;
      numberOfPeople?: number;
      bookingDateTime?: string;
      customerName?: string;
      phoneNumber?: string;
    };
  }

// Lấy danh sách bàn khả dụng
