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
    endBookingDateTime?: string;
    customerName?: string;
    phoneNumber?: string;
  };
}

// ========================= CREATE TABLE (admin) =========================
export const createTable: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Chỉ admin mới có quyền thêm bàn' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { tableNumber, seatCount, image, description, position } = req.body;
  const existingTable = await Table.findOne({ tableNumber });
  if (existingTable) {
    return res.status(400).json({ message: 'Bàn với số này đã tồn tại' });
  }

  const tableUrl = `http://localhost:3000/table/${tableNumber}`;
  const qrCodePath = path.join(__dirname, '../../Uploads/qrcodes', `table_${tableNumber}.png`);
  if (!fs.existsSync(path.dirname(qrCodePath))) {
    fs.mkdirSync(path.dirname(qrCodePath), { recursive: true });
  }
  await QRCode.toFile(qrCodePath, tableUrl);

  const table = new Table({
    tableNumber,
    seatCount,
    image,
    description,
    position,
    status: 'available',
    qrCode: `/Uploads/qrcodes/table_${tableNumber}.png`,
    qrScanLockUntil: null
  });

  const savedTable = await table.save();
  res.status(201).json({ message: 'Thêm bàn thành công', table: savedTable });
});

// ========================= GET AVAILABLE TABLES (user) =========================
export const getAvailableTables: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.user || req.user.role !== 'user') {
    return res.status(403).json({ message: 'Chỉ người dùng mới có quyền truy cập' });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors: errors.array() });
  }

  const { numberOfPeople } = req.query;
  const now = new Date();

  let q: any = { status: 'available' };
  if (numberOfPeople) {
    q.seatCount = { $gte: Number(numberOfPeople) };
  }

  // Loại bỏ bàn đang bị lock bởi QR
  q.$or = [
    { qrScanLockUntil: { $exists: false } },
    { qrScanLockUntil: { $lte: now } }
  ];

  const tables = await Table.find(q).select('tableNumber seatCount position description image qrCode');
  res.json({ tables });
});

// ========================= CREATE BOOKING (user) =========================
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

// ========================= LOCK TABLE BY QR =========================
export const lockTableByQR: RequestHandler = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { tableNumber } = req.params;
  const table = await Table.findOne({ tableNumber });
  if (!table) {
    return res.status(404).json({ message: 'Bàn không tồn tại' });
  }

  const now = new Date();
  if ((table.qrScanLockUntil && table.qrScanLockUntil > now) || table.status === 'booked') {
    return res.status(400).json({ message: `Bàn này hiện không khả dụng, vui lòng thử lại sau ${table.qrScanLockUntil?.toLocaleString('vi-VN')}` });
  }

  const lockUntil = new Date(now.getTime() + 2.5 * 60 * 60 * 1000);
  table.qrScanLockUntil = lockUntil;
  table.status = 'occupied';
  await table.save();

  res.status(200).json({
    message: `Bàn ${tableNumber} đã được khóa trong 2 tiếng rưỡi`,
    lockUntil
  });
});
