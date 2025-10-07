import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import Booking from '../../models/Booking';
import Table from '../../models/Table';
import { body, query, param, validationResult } from 'express-validator';

interface AuthRequest extends Request {
  user?: any;
  body: {
    tableId?: string;
    numberOfPeople?: number;
    bookingDateTime?: string;
    endBookingDateTime?: string;
    customerName?: string;
    phoneNumber?: string;
  };
}

/* ========================= VALIDATIONS ========================= */
export const createBookingValidation = [
  body('tableId').isMongoId().withMessage('ID bàn phải là ObjectId hợp lệ'),
  body('numberOfPeople').isInt({ min: 1 }).withMessage('Số người phải là số nguyên dương'),
  body('bookingDateTime').isISO8601().withMessage('Thời gian đến phải là ISO8601'),
  body('endBookingDateTime').isISO8601().withMessage('Thời gian về phải là ISO8601'),
  body('customerName').notEmpty().withMessage('Tên khách không được để trống'),
  body('phoneNumber')
    .matches(/^(\+?[0-9]{1,4})?[0-9]{9,12}$/)
    .withMessage('Số điện thoại không hợp lệ')
];

export const getAvailableTablesValidation = [
  query('numberOfPeople').optional().isInt({ min: 1 }).withMessage('Số người phải là số nguyên dương'),
];

export const getAvailableTimesValidation = [
  param('id').isMongoId().withMessage('ID bàn phải là ObjectId hợp lệ'),
];

export const cancelBookingValidation = [
  param('id').isMongoId().withMessage('ID đặt bàn phải là ObjectId hợp lệ'),
];

/* ========================= CREATE BOOKING ========================= */
export const createBooking: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user || req.user.role !== 'user') {
      return res.status(403).json({ message: 'Chỉ người dùng mới có quyền đặt bàn' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    }

    const { tableId, numberOfPeople, bookingDateTime, endBookingDateTime, customerName, phoneNumber } = req.body;

    const table = await Table.findById(tableId);
    if (!table) return res.status(404).json({ message: 'Bàn không tồn tại' });

    // Check QR lock
    const now = new Date();
    if (table.qrScanLockUntil && table.qrScanLockUntil > now) {
      return res.status(400).json({
        message: `Bàn này đang được sử dụng và sẽ khả dụng lại vào ${table.qrScanLockUntil.toLocaleString('vi-VN')}`
      });
    }

    if (table.seatCount < (numberOfPeople || 0)) {
      return res.status(400).json({ message: 'Số người vượt quá số chỗ ngồi của bàn' });
    }

    const startTime = new Date(bookingDateTime as string);
    const endTime = new Date(endBookingDateTime as string);
    if (isNaN(startTime.getTime()) || isNaN(endTime.getTime()) || startTime <= now || endTime <= startTime) {
      return res.status(400).json({ message: 'Thời gian không hợp lệ' });
    }

    // Check conflict
    const candidateBookings = await Booking.find({
      tableId,
      status: { $in: ['pending', 'confirmed'] },
      bookingDateTime: { $lt: endTime },
    });

    const hasConflict = candidateBookings.some((b) => {
      const existingStart = new Date(b.bookingDateTime);
      const existingEnd = b.endBookingDateTime
        ? new Date(b.endBookingDateTime)
        : new Date(existingStart.getTime() + 2 * 60 * 60 * 1000);
      return existingStart < endTime && existingEnd > startTime;
    });

    if (hasConflict) {
      return res.status(400).json({ message: 'Khoảng thời gian này đã có người đặt.' });
    }

    const booking = new Booking({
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

    const savedBooking = await booking.save();
    const populated = await Booking.findById(savedBooking._id)
      .populate('tableId', 'tableNumber seatCount position description image qrCode')
      .populate('userId', 'name email phone');

    res.status(201).json({ message: 'Đặt bàn thành công', booking: populated });

  } catch (err: any) {
    res.status(500).json({ message: 'Lỗi server khi tạo booking', error: err.message });
  }
});

export const getAllTables: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  let query: any = {};
  // Filter số ghế nếu có query numberOfPeople
  if (req.query.numberOfPeople) {
    const numberOfPeople = parseInt(req.query.numberOfPeople as string);
    query = { seatCount: { $gte: numberOfPeople } };
  }
  // Filter available nếu có query available=true
  if (req.query.available === 'true') {
    query = { ...query, status: 'available' };
  }

  const tables = await Table.find(query).select('tableNumber seatCount position description image qrCode status qrScanLockUntil');

  // Auto reset trạng thái nếu qrScanLockUntil hết hạn
  const now = new Date();
  for (const table of tables) {
    if (table.qrScanLockUntil && table.qrScanLockUntil < now && table.status === 'occupied') {
      table.status = 'available';
      table.qrScanLockUntil = null;
      await table.save();
    }
  }

  res.json({ tables });
});

/* ========================= GET AVAILABLE TIMES ========================= */
export const getAvailableTimes: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user || req.user.role !== 'user') {
    return res.status(403).json({ message: 'Chỉ người dùng mới có quyền truy cập' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { id } = req.params;
  const table = await Table.findById(id);
  if (!table) return res.status(404).json({ message: 'Bàn không tồn tại' });

  const now = new Date();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  const bookings = await Booking.find({
    tableId: id,
    status: { $in: ['pending', 'confirmed'] },
    bookingDateTime: { $lte: endOfMonth },
  });

  const bookedTimes = bookings.map((b) => {
    const start = new Date(b.bookingDateTime);
    const end = b.endBookingDateTime ? new Date(b.endBookingDateTime) : new Date(start.getTime() + 2 * 60 * 60 * 1000);
    return { start, end };
  });

  const availableTimes: string[] = [];
  let currentTime = new Date(now);
  const minutes = currentTime.getMinutes();
  if (minutes % 30 !== 0) {
    currentTime.setMinutes(minutes + (30 - (minutes % 30)));
    currentTime.setSeconds(0);
    currentTime.setMilliseconds(0);
  }

  while (currentTime <= endOfMonth) {
    const candidateEnd = new Date(currentTime.getTime() + 2 * 60 * 60 * 1000);
    const isBooked = bookedTimes.some((bt) => currentTime < bt.end && candidateEnd > bt.start);
    if (!isBooked) {
      availableTimes.push(currentTime.toISOString());
    }
    currentTime = new Date(currentTime.getTime() + 30 * 60 * 1000);
  }

  res.json({ availableTimes });
});

/* ========================= GET USER BOOKINGS ========================= */
export const getUserBookings: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Không được phép truy cập' });
  }

  const bookings = await Booking.find({ userId: req.user._id })
    .populate('tableId', 'tableNumber seatCount position description image qrCode')
    .sort({ bookingDateTime: -1 });

  res.status(200).json({ bookings });
});

/* ========================= CANCEL BOOKING ========================= */
export const cancelBooking: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Không được phép truy cập' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { id } = req.params;
  const booking = await Booking.findById(id);
  if (!booking) return res.status(404).json({ message: 'Đặt bàn không tồn tại' });

  if (booking.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Bạn không có quyền hủy đặt bàn này' });
  }

  if (!['pending', 'confirmed'].includes(booking.status)) {
    return res.status(400).json({ message: 'Chỉ có thể hủy khi booking đang pending hoặc confirmed' });
  }

  const now = new Date();
  const bookingEndTime = booking.endBookingDateTime
    ? new Date(booking.endBookingDateTime)
    : new Date(new Date(booking.bookingDateTime).getTime() + 2 * 60 * 60 * 1000);

  if (now >= bookingEndTime) {
    return res.status(400).json({ message: 'Không thể hủy booking đã hết giờ' });
  }

  booking.status = 'cancelled';
  await booking.save();

  res.status(200).json({ message: 'Hủy đặt bàn thành công', booking });
});

/* ========================= GET ACTIVE BOOKINGS ========================= */
export const getActiveBookings: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Không được phép truy cập' });
  }

  const now = new Date();
  const bookings = await Booking.find({
    userId: req.user._id,
    status: { $in: ['pending', 'confirmed'] },
    $or: [
      { endBookingDateTime: { $gt: now } },
      {
        $and: [
          { endBookingDateTime: { $exists: false } },
          { bookingDateTime: { $gt: new Date(now.getTime() - 2 * 60 * 60 * 1000) } }
        ]
      }
    ]
  }).populate('tableId', 'tableNumber seatCount position description image qrCode');

  res.status(200).json({ bookings });
});

/* ========================= LOCK TABLE BY QR ========================= */
export const lockTableByQR: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { tableNumber } = req.params;
  const table = await Table.findOne({ tableNumber });
  if (!table) return res.status(404).json({ message: 'Bàn không tồn tại' });

  const now = new Date();
  if ((table.qrScanLockUntil && table.qrScanLockUntil > now) || table.status === 'booked') {
    return res.status(400).json({ message: `Bàn này hiện không khả dụng, vui lòng thử lại sau ${table.qrScanLockUntil?.toLocaleString('vi-VN')}` });
  }

  table.qrScanLockUntil = new Date(now.getTime() + 2.5 * 60 * 60 * 1000);
  table.status = 'occupied';
  await table.save();

  res.status(200).json({ message: `Bàn ${tableNumber} đã được khóa trong 2 tiếng rưỡi`, lockUntil: table.qrScanLockUntil });
});

/* ========================= GET ALL TABLES (ADMIN) ========================= */
export const getAllTables: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Chỉ admin mới có quyền truy cập' });
  }

  const tables = await Table.find().select('tableNumber seatCount position description image qrCode status qrScanLockUntil');
  res.json({ tables });
});
/* Validation khi quét QR */
export const scanTableQrValidation = [
  param('id').isMongoId().withMessage('ID bàn phải là ObjectId hợp lệ'),
];

/* Hàm xử lý khi quét QR */
export const scanTableQr = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const table = await Table.findById(id);
  if (!table) {
    return res.status(404).json({ message: 'Bàn không tồn tại' });
  }

  const now = new Date();
  if (table.qrScanLockUntil && table.qrScanLockUntil > now) {
    return res.status(400).json({
      message: `Bàn này đã được quét QR và sẽ khả dụng lại vào ${table.qrScanLockUntil.toLocaleString('vi-VN')}`
    });
  }

  // Lock bàn trong 2 tiếng rưỡi
  table.qrScanLockUntil = new Date(now.getTime() + 2.5 * 60 * 60 * 1000);
  table.status = 'occupied';
  await table.save();

  res.status(200).json({
    message: `Bàn ${table.tableNumber} đã được khóa trong 2 tiếng rưỡi`,
    lockUntil: table.qrScanLockUntil
  });
});