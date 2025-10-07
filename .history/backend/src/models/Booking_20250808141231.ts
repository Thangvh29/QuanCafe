```typescript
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
export const getAvailableTables: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { numberOfPeople, bookingDateTime } = req.query;

  // Validate query params
  if (numberOfPeople && isNaN(Number(numberOfPeople))) {
    res.status(400).json({ message: 'Số người phải là số hợp lệ' });
    return;
  }
  const peopleCount = Number(numberOfPeople);

  let query: any = { status: 'available' };
  if (peopleCount) {
    query.seatCount = { $gte: peopleCount };
  }

  // Kiểm tra bàn không bị đặt trong khoảng thời gian yêu cầu
  if (bookingDateTime) {
    const requestedTime = new Date(bookingDateTime as string);
    if (isNaN(requestedTime.getTime())) {
      res.status(400).json({ message: 'Thời gian đặt không hợp lệ' });
      return;
    }

    const startTime = new Date(requestedTime.getTime() - 2 * 60 * 60 * 1000);
    const endTime = new Date(requestedTime.getTime() + 2 * 60 * 60 * 1000);

    const bookedTableIds = await Booking.find({
      bookingDateTime: { $gte: startTime, $lte: endTime },
      status: { $in: ['pending', 'confirmed'] },
    }).distinct('tableId');

    query._id = { $nin: bookedTableIds };
  }

  const tables = await Table.find(query).select('tableNumber seatCount image description position');
  console.log('getAvailableTables - Returning tables:', tables);

  res.status(200).json({ tables });
});

// Tạo đặt bàn
export const createBooking: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const { tableId, numberOfPeople, bookingDateTime, customerName, phoneNumber } = req.body;

  // Validation được xử lý trong routes, chỉ kiểm tra logic nghiệp vụ
  const table = await Table.findById(tableId);
  if (!table) {
    res.status(404).json({ message: 'Bàn không tồn tại' });
    return;
  }

  if (numberOfPeople > table.seatCount) {
    res.status(400).json({ message: 'Số người