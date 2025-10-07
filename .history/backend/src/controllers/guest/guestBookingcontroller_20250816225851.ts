// guestBookingcontroller.ts
import { RequestHandler, Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { body, param, query, validationResult } from 'express-validator';
import Booking from '../../models/Booking';
import Table from '../../models/Table';

// INTERFACE
interface GuestRequest extends Request {
  session: any; // Để lưu bookingId tạm
  body: {
    tableId?: string;
    numberOfPeople?: number;
    bookingDateTime?: string;
    endBookingDateTime?: string;
    customerName?: string;
    phoneNumber?: string;
  };
  query: {
    numberOfPeople?: string;
  };
  params: {
    id?: string;
  };
}

// VALIDATION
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

export const getAvailableTimesValidation = [
  param('id').isMongoId().withMessage('ID bàn phải là ObjectId hợp lệ'),
];

export const cancelBookingValidation = [
  param('id').isMongoId().withMessage('ID đặt bàn phải là ObjectId hợp lệ'),
];

export const scanTableQrValidation = [
  param('id').isMongoId().withMessage('ID bàn phải là ObjectId hợp lệ'),
];

// HELPER: Validate Request
const validate = (req: GuestRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
    return false;
  }
  return true;
};

// HELPER: Get or create pending booking from session
const getOrCreatePendingBooking = async (req: GuestRequest) => {
  let bookingId = req.session.bookingId;
  let booking = bookingId ? await Booking.findById(bookingId) : null;

  if (!booking || booking.status !== 'pending') {
    booking = new Booking({
      customerName: 'Guest', // Default tạm
      phoneNumber: '', // Default tạm
      numberOfPeople: 1, // Default tạm
      status: 'pending',
    });
    await booking.save();
    req.session.bookingId = booking._id.toString();
  }
  return booking;
};

// GET AVAILABLE TABLES (public)
export const getAvailableTables: RequestHandler = asyncHandler(async (req: GuestRequest, res: Response) => {
  const { numberOfPeople } = req.query;
  const now = new Date();

  // Reset status cho tables expired
  await Table.updateMany(
    { qrScanLockUntil: { $lt: now }, status: 'occupied' },
    { $set: { status: 'available', qrScanLockUntil: null, lockedBy: null } }
  );

  // Trả về tất cả bàn, chỉ filter theo seatCount nếu có
  let query: any = {};
  if (numberOfPeople) {
    query.seatCount = { $gte: Number(numberOfPeople) };
  }

  const tables = await Table.find(query).sort({ tableNumber: 1 });
  res.json({ tables });
});

// GET AVAILABLE TIMES FOR TABLE (public)
export const getAvailableTimes: RequestHandler = asyncHandler(async (req: GuestRequest, res: Response) => {
  if (!validate(req, res)) return;
  const { id } = req.params;

  const table = await Table.findById(id);
  if (!table) {
    return res.status(404).json({ message: 'Bàn không tồn tại' });
  }

  const now = new Date();
  const bookings = await Booking.find({
    tableId: id,
    status: { $in: ['pending', 'confirmed'] },
    endBookingDateTime: { $gt: now }
  }).sort({ bookingDateTime: 1 });

  // Tạo mảng thời gian khả dụng (giả sử khoảng thời gian 2 giờ)
  const availableTimes = [];
  const startTime = new Date(now.getTime() + 30 * 60 * 1000); // Bắt đầu từ 30 phút sau
  const endTime = new Date(now.getTime() + 24 * 60 * 60 * 1000); // Trong vòng 24 giờ tới

  for (let time = startTime; time < endTime; time = new Date(time.getTime() + 30 * 60 * 1000)) {
    const bookingEnd = new Date(time.getTime() + 2 * 60 * 60 * 1000);
    const isAvailable = !bookings.some(b => {
      const bStart = new Date(b.bookingDateTime);
      const bEnd = new Date(b.endBookingDateTime);
      return (time < bEnd && bookingEnd > bStart);
    });
    if (isAvailable) {
      availableTimes.push({ start: time.toISOString(), end: bookingEnd.toISOString() });
    }
  }

  res.json({ availableTimes });
});

// CREATE BOOKING
export const createBooking: RequestHandler = asyncHandler(async (req: GuestRequest, res: Response) => {
  if (!validate(req, res)) return;
  const { tableId, numberOfPeople, bookingDateTime, endBookingDateTime, customerName, phoneNumber } = req.body;

  const table = await Table.findById(tableId);
  if (!table) {
    return res.status(404).json({ message: 'Bàn không tồn tại' });
  }

  if (numberOfPeople > table.seatCount) {
    return res.status(400).json({ message: 'Số người vượt quá sức chứa bàn' });
  }

  const now = new Date();
  const bookingStart = new Date(bookingDateTime);
  const bookingEnd = new Date(endBookingDateTime);

  if (bookingStart <= now || bookingEnd <= bookingStart) {
    return res.status(400).json({ message: 'Thời gian đặt bàn không hợp lệ' });
  }

  const conflictingBookings = await Booking.find({
    tableId,
    status: { $in: ['pending', 'confirmed'] },
    $or: [
      { bookingDateTime: { $lt: bookingEnd, $gte: bookingStart } },
      { endBookingDateTime: { $gt: bookingStart, $lte: bookingEnd } },
      { $and: [{ bookingDateTime: { $lte: bookingStart } }, { endBookingDateTime: { $gte: bookingEnd } }] }
    ]
  });

  if (conflictingBookings.length > 0) {
    return res.status(400).json({ message: 'Bàn đã được đặt trong khoảng thời gian này' });
  }

  const booking = new Booking({
    tableId,
    seatCount: table.seatCount,
    numberOfPeople,
    bookingDateTime: bookingStart,
    endBookingDateTime: bookingEnd,
    customerName,
    phoneNumber,
    status: 'pending',
    // userId: null (vì guest, giả sử model cho phép optional)
  });

  await booking.save();

  table.status = 'booked';
  await table.save();

  // Lưu vào session nếu cần theo dõi
  req.session.bookingId = booking._id.toString();

  res.status(201).json({ message: 'Đặt bàn thành công', booking });
});

// CANCEL BOOKING
export const cancelBooking: RequestHandler = asyncHandler(async (req: GuestRequest, res: Response) => {
  if (!validate(req, res)) return;
  const { id } = req.params;

  const booking = await Booking.findById(id);
  if (!booking) {
    return res.status(404).json({ message: 'Không tìm thấy đặt bàn' });
  }

  if (booking.status !== 'pending' && booking.status !== 'confirmed') {
    return res.status(400).json({ message: 'Chỉ có thể hủy khi booking đang pending hoặc confirmed' });
  }

  const now = new Date();
  const bookingEndTime = new Date(booking.endBookingDateTime);

  if (now >= bookingEndTime) {
    return res.status(400).json({ message: 'Không thể hủy booking đã hết giờ' });
  }

  booking.status = 'cancelled';
  await booking.save();

  // Cập nhật trạng thái bàn về 'available'
  const table = await Table.findById(booking.tableId);
  if (table) {
    table.status = 'available';
    table.qrScanLockUntil = null;
    await table.save();
  }

  // Xóa session nếu khớp
  if (req.session.bookingId === id) {
    req.session.bookingId = null;
  }

  res.status(200).json({ message: 'Hủy đặt bàn thành công', booking });
});

// SCAN TABLE QR
export const scanTableQr: RequestHandler = asyncHandler(async (req: GuestRequest, res: Response) => {
  if (!validate(req, res)) return;
  const { id } = req.params;

  const table = await Table.findById(id);
  if (!table) {
    return res.status(404).json({ message: 'Bàn không tồn tại' });
  }

  const now = new Date();
  if (table.qrScanLockUntil && table.qrScanLockUntil > now) {
    return res.status(400).json({
      message: `Bàn này đã được quét QR và sẽ sẽ khả dụng lại vào ${table.qrScanLockUntil.toLocaleString('vi-VN')}`
    });
  }

  table.qrScanLockUntil = new Date(now.getTime() + 2.5 * 60 * 60 * 1000);
  table.status = 'occupied';
  table.lockedBy = null; // Guest không có user
  await table.save();

  res.status(200).json({
    message: `Bàn ${table.tableNumber} đã được khóa trong 2 tiếng rưỡi`,
    lockUntil: table.qrScanLockUntil
  });
});