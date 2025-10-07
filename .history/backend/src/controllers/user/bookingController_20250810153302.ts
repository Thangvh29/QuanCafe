import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Booking from '../../models/Booking';
import Table from '../../models/Table';
import { body, query, param, validationResult } from 'express-validator';
import QRCode from 'qrcode';
import path from 'path';
import fs from 'fs';

interface AuthRequest extends Request {
  user?: any;
  body: {
    tableId?: string;
    numberOfPeople?: number;
    bookingDateTime?: string;
    endBookingDateTime?: string; // thêm
    customerName?: string;
    phoneNumber?: string;
    tableNumber?: number;
    seatCount?: number;
    image?: string;
    description?: string;
    position?: string;
  };
}

// ========================= CREATE TABLE (admin) =========================
export const createTableValidation = [
  body('tableNumber').isInt({ min: 1 }).withMessage('Số bàn phải là số nguyên dương'),
  body('seatCount').isInt({ min: 1, max: 100 }).withMessage('Số chỗ ngồi phải từ 1 đến 100'),
  body('image').matches(/^\/Uploads\/.*\.(jpg|jpeg|png|gif|webp)$/).withMessage('Đường dẫn ảnh không hợp lệ'),
  body('description').notEmpty().withMessage('Mô tả không được để trống'),
  body('position').notEmpty().withMessage('Vị trí không được để trống'),
];

export const createBooking: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user || req.user.role !== 'user') {
    return res.status(403).json({ message: 'Chỉ người dùng mới có quyền đặt bàn' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { tableId, numberOfPeople, bookingDateTime, endBookingDateTime, customerName, phoneNumber } = req.body;

  // Kiểm tra bàn tồn tại
  const table = await Table.findById(tableId);
  if (!table) {
    return res.status(404).json({ message: 'Bàn không tồn tại' });
  }

  const now = new Date();
  // Nếu bàn đang bị lock bởi QR
  if (table.qrScanLockUntil && table.qrScanLockUntil > now) {
    return res.status(400).json({
      message: `Bàn này đang được sử dụng và sẽ khả dụng lại vào ${table.qrScanLockUntil.toLocaleString('vi-VN')}`
    });
  }

  // Kiểm tra số người
  if (table.seatCount < numberOfPeople) {
    return res.status(400).json({ message: 'Số người vượt quá số chỗ ngồi của bàn' });
  }

  const startTime = new Date(bookingDateTime as string);
  const endTime = new Date(endBookingDateTime as string);
  if (startTime <= now || endTime <= startTime) {
    return res.status(400).json({ message: 'Thời gian không hợp lệ' });
  }

  // Kiểm tra trùng giờ
  const candidateBookings = await Booking.find({
    tableId,
    status: { $in: ['pending', 'confirmed'] },
    bookingDateTime: { $lt: endTime },
  });

  const hasConflict = candidateBookings.some((b) => {
    const existingStart = new Date(b.bookingDateTime);
    const existingEnd = b.endBookingDateTime ? new Date(b.endBookingDateTime) : new Date(existingStart.getTime() + 2 * 60 * 60 * 1000);
    return existingStart < endTime && existingEnd > startTime;
  });

  if (hasConflict) {
    return res.status(400).json({ message: 'Khoảng thời gian này đã có người đặt.' });
  }

  const newBooking = new Booking({
    userId: req.user._id,
    tableId,
    seatCount: table.seatCount,
    numberOfPeople,
    bookingDateTime: startTime,
    endBookingDateTime: endTime,
    customerName,
    phoneNumber,
    status: 'pending'
  });

  const savedBooking = await newBooking.save();
  const populatedBooking = await Booking.findById(savedBooking._id)
    .populate('tableId', 'tableNumber seatCount position description image qrCode');

  res.status(201).json({ message: 'Đặt bàn thành công', booking: populatedBooking });
});

// ========================= GET AVAILABLE TABLES (user) =========================
export const getAvailableTablesValidation = [
  query('numberOfPeople').optional().isInt({ min: 1 }).withMessage('Số người phải là số nguyên dương'),
];

export const getAvailableTables: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('getAvailableTables - No user found in request');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  if (req.user.role !== 'user') {
    console.log('getAvailableTables - User role is not user:', req.user.role);
    res.status(403).json({ message: 'Chỉ người dùng mới có quyền truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { numberOfPeople } = req.query;
  let q: any = { status: 'available' };
  if (numberOfPeople) {
    q.seatCount = { $gte: Number(numberOfPeople) };
  }

  const tables = await Table.find(q).select('tableNumber seatCount position description image qrCode');
  console.log('getAvailableTables - Returning tables:', tables);
  res.json({ tables });
});

// ========================= GET AVAILABLE TIMES (user) =========================
export const getAvailableTimesValidation = [
  param('id').isMongoId().withMessage('ID bàn phải là ObjectId hợp lệ'),
];

export const getAvailableTimes: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('getAvailableTimes - No user found in request');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  if (req.user.role !== 'user') {
    console.log('getAvailableTimes - User role is not user:', req.user.role);
    res.status(403).json({ message: 'Chỉ người dùng mới có quyền truy cập' });
    return;
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return;
  }

  const { id } = req.params;
  const table = await Table.findById(id);
  if (!table) {
    res.status(404).json({ message: 'Bàn không tồn tại' });
    return;
  }

  const now = new Date();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  // Lấy booking pending/confirmed trong khoảng từ now tới endOfMonth (dù booking cũ có endBookingDateTime hay không)
  const bookings = await Booking.find({
    tableId: id,
    status: { $in: ['pending', 'confirmed'] },
    bookingDateTime: { $lte: endOfMonth },
  });

  // Chuyển sang khoảng đã chiếm chỗ: start / end (ưu tiên endBookingDateTime, nếu không có fallback +2h)
  const bookedTimes: { start: Date; end: Date }[] = bookings.map((b) => {
    const start = new Date(b.bookingDateTime);
    const end = b.endBookingDateTime ? new Date(b.endBookingDateTime) : new Date(start.getTime() + 2 * 60 * 60 * 1000);
    return { start, end };
  });

  const availableTimes: string[] = [];
  let currentTime = new Date(now);
  // làm tròn lên 30 phút
  const minutes = currentTime.getMinutes();
  if (minutes % 30 !== 0) {
    currentTime.setMinutes(minutes + (30 - (minutes % 30)));
    currentTime.setSeconds(0);
    currentTime.setMilliseconds(0);
  }

  while (currentTime <= endOfMonth) {
    const candidateEnd = new Date(currentTime.getTime() + 2 * 60 * 60 * 1000); // slot length displayed = 2 giờ (frontend sẽ cho chọn giờ về riêng)
    // nếu candidate  bị trùng với bất kỳ bookedTimes nào thì skip
    const isBooked = bookedTimes.some((bt) => currentTime < bt.end && candidateEnd > bt.start);
    if (!isBooked) {
      availableTimes.push(currentTime.toISOString());
    }
    currentTime = new Date(currentTime.getTime() + 30 * 60 * 1000);
  }

  res.json({ availableTimes });
});

// ========================= CREATE BOOKING (user) =========================
// Validation (đã thêm endBookingDateTime)
export const createBookingValidation = [
  body('tableId').isMongoId().withMessage('ID bàn phải là ObjectId hợp lệ'),
  body('numberOfPeople').isInt({ min: 1 }).withMessage('Số người phải là số nguyên dương'),
  body('bookingDateTime').isISO8601().withMessage('Thời gian đặt phải là định dạng ISO'),
  body('endBookingDateTime').isISO8601().withMessage('Thời gian về phải là định dạng ISO'),
  body('customerName').notEmpty().withMessage('Tên khách hàng không được để trống'),
  body('phoneNumber').matches(/^(\+?[0-9]{1,4})?[0-9]{9,12}$/).withMessage('Số điện thoại không hợp lệ'),
];

export const createBooking: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  try {
    console.log('createBooking - Request body:', req.body);
    console.log('createBooking - User:', req.user);

    if (!req.user) {
      console.log('createBooking - No user found');
      return res.status(401).json({ message: 'Không được phép truy cập' });
    }

    if (req.user.role !== 'user') {
      console.log('createBooking - User role is not user:', req.user.role);
      return res.status(403).json({ message: 'Chỉ người dùng mới có quyền đặt bàn' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('createBooking - Validation errors:', errors.array());
      return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    }

    const { tableId, numberOfPeople, bookingDateTime, endBookingDateTime, customerName, phoneNumber } = req.body;

    // Kiểm tra bàn tồn tại
    const table = await Table.findById(tableId);
    if (!table) {
      console.log('createBooking - Table not found:', tableId);
      return res.status(404).json({ message: 'Bàn không tồn tại' });
    }

    // Kiểm tra số người
    if (table.seatCount < (numberOfPeople || 0)) {
      console.log('createBooking - Too many people:', numberOfPeople, 'vs', table.seatCount);
      return res.status(400).json({ message: 'Số người vượt quá số chỗ ngồi của bàn' });
    }

    // Kiểm tra thời gian hợp lệ
    const startTime = new Date(bookingDateTime as string);
    const endTime = new Date(endBookingDateTime as string);
    if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
      console.log('createBooking - Invalid booking or end time:', bookingDateTime, endBookingDateTime);
      return res.status(400).json({ message: 'Thời gian đặt hoặc thời gian về không hợp lệ' });
    }

    const now = new Date();
    if (startTime <= now) {
      console.log('createBooking - Past time:', startTime, 'vs', now);
      return res.status(400).json({ message: 'Không thể đặt bàn cho thời gian trong quá khứ' });
    }

    if (endTime <= startTime) {
      console.log('createBooking - End time before start time:', endTime, '<=', startTime);
      return res.status(400).json({ message: 'Giờ về phải lớn hơn giờ đến' });
    }

    // Kiểm tra xung đột thời gian:
    // Lấy các booking hiện tại có bookingDateTime < endTime (nhiều booking có thể bắt đầu trước endTime)
    const candidateBookings = await Booking.find({
      tableId,
      status: { $in: ['pending', 'confirmed'] },
      bookingDateTime: { $lt: endTime },
    });

    // Kiểm tra overlap bằng logic JS (ưu tiên endBookingDateTime nếu có, ngược lại fallback +2 giờ)
    const hasConflict = candidateBookings.some((b) => {
      const existingStart = new Date(b.bookingDateTime);
      const existingEnd = b.endBookingDateTime ? new Date(b.endBookingDateTime) : new Date(existingStart.getTime() + 2 * 60 * 60 * 1000);
      // overlap nếu existingStart < endTime && existingEnd > startTime
      return existingStart < endTime && existingEnd > startTime;
    });

    if (hasConflict) {
      console.log('createBooking - Time conflict found for table:', tableId);
      return res.status(400).json({
        message: 'Khoảng thời gian này đã có người đặt. Vui lòng chọn thời gian khác.'
      });
    }

    // Tạo booking mới (lưu endBookingDateTime)
    const newBooking = new Booking({
      userId: req.user._id,
      tableId,
      seatCount: table.seatCount,
      numberOfPeople,
      bookingDateTime: startTime,
      endBookingDateTime: endTime,
      customerName,
      phoneNumber,
      status: 'pending'
    });

    const savedBooking = await newBooking.save();
    console.log('createBooking - Saved booking:', savedBooking);

    // Populate thông tin table để trả về
    const populatedBooking = await Booking.findById(savedBooking._id)
      .populate('tableId', 'tableNumber seatCount position description image qrCode')
      .populate('userId', 'name email phone');

    console.log('createBooking - Success');
    res.status(201).json({
      message: 'Đặt bàn thành công',
      booking: populatedBooking
    });

  } catch (err: any) {
    console.error('createBooking - Error:', err);
    res.status(500).json({
      message: 'Lỗi server khi tạo booking',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

// ========================= GET USER BOOKINGS (user) =========================
export const getUserBookings: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('getUserBookings - No user found in request');
    res.status(401).json({ message: 'Không được phép truy cập' });
    return;
  }

  const bookings = await Booking.find({ userId: req.user._id })
    .populate('tableId', 'tableNumber seatCount position description image qrCode')
    .sort({ bookingDateTime: -1 })
    .select('-__v');

  console.log('getUserBookings - Returning bookings:', bookings);

  res.status(200).json({ bookings });
});

// ========================= CANCEL BOOKING (user) =========================
export const cancelBookingValidation = [
  param('id').isMongoId().withMessage('ID đặt bàn phải là ObjectId hợp lệ'),
];

export const cancelBooking: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    console.log('cancelBooking - No user found in request');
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

  const now = new Date();
  const bookingEndTime = booking.endBookingDateTime
    ? new Date(booking.endBookingDateTime)
    : new Date(new Date(booking.bookingDateTime).getTime() + 2 * 60 * 60 * 1000);

  if (now >= bookingEndTime) {
    res.status(400).json({ message: 'Không thể hủy booking đã hết giờ' });
    return;
  }

  booking.status = 'cancelled';
  const updatedBooking = await booking.save();
  console.log('cancelBooking - Cancelled booking:', updatedBooking);

  res.status(200).json({ message: 'Hủy đặt bàn thành công', booking: updatedBooking });
});

// ========================= GET ALL TABLES (admin) =========================
export const getAllTables: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ message: 'Chỉ admin mới có quyền truy cập' });
    return;
  }

  const tables = await Table.find().select('tableNumber seatCount position description image qrCode status');
  console.log('getAllTables - Returning tables:', tables);
  res.json({ tables });
});
// Lấy booking đang hoạt động cho user (để hủy)
export const getActiveBookings: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Không được phép truy cập' });
  }

  const now = new Date();

  const bookings = await Booking.find({
    userId: req.user._id,
    status: { $in: ['pending', 'confirmed'] },
    $or: [
      { endBookingDateTime: { $gt: now } }, // Có giờ về và chưa hết
      { 
        $and: [
          { endBookingDateTime: { $exists: false } },
          { bookingDateTime: { $gt: new Date(now.getTime() - 2 * 60 * 60 * 1000) } } // fallback 2 giờ
        ]
      }
    ]
  })
    .populate('tableId', 'tableNumber seatCount position description image qrCode')
    .sort({ bookingDateTime: 1 });

  if (!bookings.length) {
    return res.status(200).json({ message: 'Không có booking đang hoạt động', bookings: [] });
  }

  res.status(200).json({ bookings });
});
// Khóa bàn khi khách quét QR gọi đồ
export const lockTableByQR: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { tableNumber } = req.params;

  // Tìm bàn
  const table = await Table.findOne({ tableNumber });
  if (!table) {
    return res.status(404).json({ message: 'Bàn không tồn tại' });
  }

  const now = new Date();
  const lockUntil = new Date(now.getTime() + 2.5 * 60 * 60 * 1000); // 2 tiếng rưỡi

  // Nếu bàn đang bị khóa hoặc booked
  if ((table.qrScanLockUntil && table.qrScanLockUntil > now) || table.status === 'booked') {
    return res.status(400).json({ message: 'Bàn này hiện không khả dụng' });
  }

  // Cập nhật trạng thái bàn
  table.qrScanLockUntil = lockUntil;
  table.status = 'in_use';
  await table.save();

  res.status(200).json({
    message: `Bàn ${tableNumber} đã được khóa trong 2 tiếng rưỡi`,
    lockUntil
  });
});
