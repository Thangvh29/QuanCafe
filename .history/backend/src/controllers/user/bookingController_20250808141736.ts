```typescript
import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Booking from '../../models/Booking';
import Table from '../../models/Table';
import mongoose from 'mongoose';
import { body, query, param, validationResult } from 'express-validator';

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

// Validation cho getAvailableTables
export const getAvailableTablesValidation = [
  query('numberOfPeople').optional().isInt({ min: 1 }).withMessage('Số người phải là số nguyên dương'),
  query('bookingDateTime').optional().isISO8601().withMessage('Thời gian đặt phải là định dạng ISO'),
];

// Lấy danh sách bàn khả dụng
export const getAvailableTables: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { numberOfPeople, bookingDateTime } = req.query;
  const peopleCount = Number(numberOfPeople);

  let query: any = { status: 'available' };
  if (peopleCount) {
    query.seatCount = { $gte: peopleCount };
  }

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

// Validation cho createBooking
export const createBookingValidation = [
  body('tableId').isMongoId().withMessage('tableId phải là ObjectId hợp lệ'),
  body('numberOfPeople').isInt({ min: 1 }).withMessage('Số người phải là số nguyên dương'),
  body('bookingDateTime').isISO8601().withMessage('Thời gian đặt phải là định dạng ISO'),
  body('customerName').optional().isString().notEmpty().withMessage('Tên khách hàng không được để trống'),
  body('phoneNumber').optional().matches(/^(\+?[0-9]{1,4})?[0-9]{9,12}$/).withMessage('Số điện thoại không hợp lệ'),
];

// Tạo đặt bàn
export const createBooking: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { tableId, numberOfPeople, bookingDateTime, customerName, phoneNumber } = req.body;

  const table = await Table.findById(tableId);
  if (!table) {
    res.status(404).json({ message: 'Bàn không tồn tại' });
    return;
  }

  if (numberOfPeople > table.seatCount) {
    res.status(400).json({ message: 'Số người vượt quá số chỗ ngồi của bàn' });
    return;
  }

  const requestedTime = new Date(bookingDateTime);
  if (isNaN(requestedTime.getTime())) {
    res.status(400).json({ message: 'Thời gian đặt không hợp lệ' });
    return;
  }

  const now = new Date('2025-08-08T14:15:00+07:00'); // Thời gian hiện tại: 02:15 PM +07, 08/08/2025
  if (requestedTime < now) {
    res.status(400).json({ message: 'Không thể đặt bàn trong quá khứ' });
    return;
  }

  const maxBookingDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  if (requestedTime > maxBookingDate) {
    res.status(400).json({ message: 'Chỉ có thể đặt bàn trong vòng 7 ngày tới' });
    return;
  }

  const hours = requestedTime.getHours();
  if (hours < 8 || hours >= 22) {
    res.status(400).json({ message: 'Chỉ có thể đặt bàn từ 8:00 đến 22:00' });
    return;
  }

  const startTime = new Date(requestedTime.getTime() - 2 * 60 * 60 * 1000);
  const endTime = new Date(requestedTime.getTime() + 2 * 60 * 60 * 1000);

  const existingBooking = await Booking.findOne({
    tableId,
    bookingDateTime: { $gte: startTime, $lte: endTime },
    status: { $in: ['pending', 'confirmed'] },
  });

  if (existingBooking) {
    res.status(400).json({ message: 'Bàn đã được đặt trong khoảng thời gian này' });
    return;
  }

  const newBooking = new Booking({
    userId: req.user._id, // Lưu userId
    tableId,
    seatCount: table.seatCount,
    numberOfPeople,
    bookingDateTime: requestedTime,
    customerName: customerName || req.user.name, // Mặc định req.user.name
    phoneNumber: phoneNumber || req.user.phone || '', // Mặc định req.user.phone
    status: 'pending',
  });

  const savedBooking = await newBooking.save();
  console.log('createBooking - Created booking:', savedBooking);

  const populatedBooking = await Booking.findById(savedBooking._id)
    .populate('tableId', 'tableNumber seatCount')
    .populate('userId', 'name email phone');

  res.status(201).json({ message: 'Đặt bàn thành công', booking: populatedBooking });
});

// Xem lịch sử đặt bàn
export const getUserBookings: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const bookings = await Booking.find({ userId: req.user._id })
    .populate('tableId', 'tableNumber seatCount')
    .populate('userId', 'name email phone')
    .sort({ bookingDateTime: -1 })
    .select('-__v');

  console.log('getUserBookings - Returning bookings:', bookings);

  res.status(200).json({ bookings });
});

// Validation cho cancelBooking
export const cancelBookingValidation = [
  param('id').isMongoId().withMessage('ID đặt bàn phải là ObjectId hợp lệ'),
];

// Hủy đặt bàn
export const cancelBooking: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { id } = req.params;

  const booking = await Booking.findById(id);
  if (!booking) {
    res.status(404).json({ message: 'Đặt bàn không tồn tại' });
    return;
  }

  if (booking.userId.toString() !== req.user._id.toString()) {
    res.status(403).json({ message: 'Bạn không có quyền hủy đặt bàn này' });
    return;
  }

  if (!['pending', 'confirmed'].includes(booking.status)) {
    res.status(400).json({ message: 'Chỉ có thể hủy đặt bàn ở trạng thái pending hoặc confirmed' });
    return;
  }

  booking.status = 'cancelled';
  const updatedBooking = await booking.save();
  console.log('cancelBooking - Cancelled booking:', updatedBooking);

  res.status(200).json({ message: 'Hủy đặt bàn thành công', booking: updatedBooking });
});
```